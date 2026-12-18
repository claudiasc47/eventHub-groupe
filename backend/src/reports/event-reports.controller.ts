import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import type { AuthUser } from '../common/types/authenticated-request';
import { UserRole } from '../users/user.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { ReportsService } from './reports.service';

@ApiTags('Reports')
@Controller('events/:id/reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EventReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Post()
  create(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateReportDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.reports.create(id, user.id, dto.reason);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  findByEvent(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.reports.findByEvent(id);
  }
}
