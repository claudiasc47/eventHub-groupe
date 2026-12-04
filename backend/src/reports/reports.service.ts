import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Event } from '../events/event.entity';
import { Report } from './report.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report) private readonly reports: Repository<Report>,
    @InjectRepository(Event) private readonly events: Repository<Event>,
  ) {}

  async findEventsToModerate() {
    const rows = await this.reports
      .createQueryBuilder('report')
      .select('report.event_id', 'eventId')
      .addSelect('COUNT(*)', 'reportCount')
      .addSelect('MAX(report.created_at)', 'lastReportedAt')
      .innerJoin('report.event', 'event')
      .where('event.status = :status', { status: 'PUBLISHED' })
      .groupBy('report.event_id')
      .orderBy('COUNT(*)', 'DESC')
      .getRawMany<{ eventId: string; reportCount: string; lastReportedAt: Date }>();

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
}