import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Event } from '../events/event.entity';
import { Report } from './report.entity';
import { toCsv } from '../common/utils/csv';
import { ReportsQueryDto } from './dto/reports-query.dto';
import { ConflictException, NotFoundException } from '@nestjs/common';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report) private readonly reports: Repository<Report>,
    @InjectRepository(Event) private readonly events: Repository<Event>,
  ) {}

  async findEventsToModerate(
    period: Pick<ReportsQueryDto, 'from' | 'to'> = {},
  ) {
    if (period.from && period.to && period.from > period.to) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Certaines données sont invalides.',
        details: [
          {
            field: 'to',
            message: 'La date de fin doit suivre la date de début.',
          },
        ],
      });
    }

    const query = this.reports
      .createQueryBuilder('report')
      .select('report.event_id', 'eventId')
      .addSelect('COUNT(*)', 'reportCount')
      .addSelect('MAX(report.created_at)', 'lastReportedAt')
      .innerJoin('report.event', 'event')
      .where('event.status = :status', { status: 'PUBLISHED' });

    if (period.from) {
      query.andWhere('report.createdAt >= :from', {
        from: `${period.from}T00:00:00.000Z`,
      });
    }
    if (period.to) {
      const nextDay = new Date(`${period.to}T00:00:00.000Z`);
      nextDay.setUTCDate(nextDay.getUTCDate() + 1);
      query.andWhere('report.createdAt < :to', { to: nextDay.toISOString() });
    }

    const rows = await query
      .groupBy('report.event_id')
      .orderBy('COUNT(*)', 'DESC')
      .getRawMany<{
        eventId: string;
        reportCount: string;
        lastReportedAt: Date;
      }>();

    if (rows.length === 0) return [];

    const events = await this.events.find({
      where: { id: In(rows.map((r) => r.eventId)) },
      relations: { location: true },
    });
    const byId = new Map(events.map((e) => [e.id, e]));

    return rows.flatMap((row) => {
      const event = byId.get(row.eventId);
      if (!event) return [];
      return [
        {
          event: {
            id: event.id,
            name: event.name,
            startDate: event.startDate,
            endDate: event.endDate,
            location: { id: event.location.id, name: event.location.name },
            status: event.status,
          },
          reportCount: Number(row.reportCount),
          lastReportedAt: new Date(row.lastReportedAt).toISOString(),
        },
      ];
    });
  }

  toCsvFile(
    items: Awaited<ReturnType<ReportsService['findEventsToModerate']>>,
  ): string {
    return toCsv(
      [
        'eventId',
        'eventName',
        'location',
        'startDate',
        'endDate',
        'status',
        'reportCount',
        'lastReportedAt',
      ],
      items.map((item) => [
        item.event.id,
        item.event.name,
        item.event.location.name,
        new Date(item.event.startDate).toISOString(),
        new Date(item.event.endDate).toISOString(),
        item.event.status,
        item.reportCount,
        item.lastReportedAt,
      ]),
    );
  }

  async create(eventId: string, reporterId: string, reason: string) {
    const event = await this.events.findOne({
      where: { id: eventId },
      select: { id: true, status: true },
    });

    if (!event || String(event.status) !== 'PUBLISHED') {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: 'Événement introuvable.',
      });
    }

    const alreadyReported = await this.reports.existsBy({
      event: { id: eventId },
      reporter: { id: reporterId },
    });
    if (alreadyReported) {
      throw new ConflictException({
        code: 'ALREADY_REPORTED',
        message: 'Vous avez déjà signalé cet événement.',
      });
    }

    const saved = await this.reports.save(
      this.reports.create({
        event: { id: eventId },
        reporter: { id: reporterId },
        reason: reason.trim(),
      }),
    );

    return {
      id: saved.id,
      eventId,
      reason: saved.reason,
      createdAt: saved.createdAt.toISOString(),
    };
  }

  async findByEvent(eventId: string) {
    if (!(await this.events.existsBy({ id: eventId }))) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: 'Événement introuvable.',
      });
    }

    const list = await this.reports.find({
      where: { event: { id: eventId } },
      relations: { reporter: true },
      order: { createdAt: 'DESC' },
    });

    return list.map((report) => ({
      id: report.id,
      reason: report.reason,
      createdAt: report.createdAt.toISOString(),
      reporter: { id: report.reporter.id, pseudo: report.reporter.pseudo },
    }));
  }
}
