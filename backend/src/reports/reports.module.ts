import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Event } from '../events/event.entity';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { Report } from './report.entity';
import { EventReportsController } from './event-reports.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Report, Event])],
  controllers: [ReportsController, EventReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
