import { Body, Controller, Get, Header, Headers, HttpCode, HttpException, Post, Query } from '@nestjs/common';
import type { ManagerSnapshot, ManagerDrilldown, ManagerMetric, StaffRequestRow } from '@tellboss/contracts';
import { StaffService } from './staff.service';
import { requestBoundary, requestQueueSelect, requestQueueView } from './request-queue.service';

function fail(code: string, status: number): never { throw new HttpException({ code }, status); }
const validId = (value: unknown): value is string => typeof value === 'string' && value.length > 0 && value.length <= 128;
async function execute<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); } catch (error) { if (error instanceof HttpException) throw error; return fail('DATABASE_UNAVAILABLE', 503); }
}
export function localDay(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const get = (type: string) => parts.find(p => p.type === type)!.value;
  return get('year') + '-' + get('month') + '-' + get('day');
}
export function validDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value;
}
type Group = { departmentId: string | null; departmentName: string; open: string[]; late: string[]; opened: string[] };
export function countMembership(row: StaffRequestRow, day: string, timeZone: string): ManagerMetric[] {
  const open = ['OPEN','IN_PROGRESS','WAITING'].includes(row.status);
  const late = open && [row.timing.firstClaim, row.timing.resolution].some(m => m.state !== 'FINISHED' && m.result === 'EXCEEDED');
  return [...(open ? ['open' as const] : []), ...(late ? ['late' as const] : []), ...(localDay(new Date(row.openedAt), timeZone) === day ? ['opened' as const] : [])];
}

@Controller('staff/manager')
export class ManagerController {
  constructor(private readonly staff: StaffService) {}
  @Header('Cache-Control','no-store')
  @Post('snapshot') @HttpCode(200)
  snapshot(@Headers('authorization') auth: string | undefined, @Body() value: unknown): Promise<ManagerSnapshot> {
    const input = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string,unknown> : {};
    const hotelId = input.hotelId;
    if (!validId(hotelId) || (input.day !== undefined && !validDay(input.day))) fail('INVALID_INPUT',400);
    return execute(() => this.staff.withScope(auth, 'reports.read', hotelId, async (db, scope) => {
      const hotel = await db.hotel.findUniqueOrThrow({ where: { id: scope.hotelId }, select: { timeZone: true } });
      const departments = await db.department.findMany({ where: { hotelId: scope.hotelId }, select: { id: true, name: true }, orderBy: { nameKey: 'asc' } });
      const rows = await db.request.findMany({ where: requestBoundary(scope), select: requestQueueSelect, orderBy: [{ openedAt: 'asc' },{ id: 'asc' }] });
      const now = new Date();
      const day = typeof input.day === 'string' ? input.day : localDay(now, hotel.timeZone);
      const group = (departmentId: string | null, departmentName: string): Group => ({ departmentId, departmentName, open: [], late: [], opened: [] });
      const total = group(null,'Tüm otel');
      const groups = departments.map(d => group(d.id,d.name));
      const byDepartment = new Map(groups.map(g => [g.departmentId,g]));
      for (const row of rows) {
        const view = requestQueueView(row,null,now);
        for (const metric of countMembership(view,day,hotel.timeZone)) {
          total[metric].push(row.id);
          byDepartment.get(row.targetDepartmentId)?.[metric].push(row.id);
        }
      }
      await db.managerSnapshot.deleteMany({ where: { hotelId: scope.hotelId, userId: scope.userId, expiresAt: { lte: now } } });
      const all = [total,...groups];
      const snapshot = await db.managerSnapshot.create({ data: { hotelId: scope.hotelId,userId:scope.userId,evaluatedAt:now,
        expiresAt:new Date(now.getTime()+10*60*1000),day,timeZone:hotel.timeZone,groups:all } });
      return { id:snapshot.id,evaluatedAt:now.toISOString(),day,timeZone:hotel.timeZone,groups:all.map(g=>({
        departmentId:g.departmentId,departmentName:g.departmentName,open:g.open.length,late:g.late.length,opened:g.opened.length,
      })) };
    }));
  }
  @Header('Cache-Control','no-store')
  @Get('drilldown')
  drilldown(@Headers('authorization') auth:string|undefined,@Query('hotelId') hotelId?:string,@Query('snapshotId') snapshotId?:string,
    @Query('metric') metric?:string,@Query('departmentId') departmentId?:string): Promise<ManagerDrilldown> {
    if (!validId(hotelId)||!validId(snapshotId)||(metric!=='open'&&metric!=='late'&&metric!=='opened')||(departmentId!==undefined&&!validId(departmentId))) fail('INVALID_INPUT',400);
    return execute(()=>this.staff.withScope(auth,'reports.read',hotelId,async(db,scope)=>{
      const snapshot=await db.managerSnapshot.findFirst({where:{id:snapshotId,hotelId:scope.hotelId,userId:scope.userId,expiresAt:{gt:new Date()}}});
      if(!snapshot)fail('SNAPSHOT_NOT_FOUND',404);
      const group=(snapshot.groups as unknown as Group[]).find(g=>g.departmentId===(departmentId??null));
      if(!group)fail('SNAPSHOT_NOT_FOUND',404);
      const rows=await db.request.findMany({where:{...requestBoundary(scope),id:{in:group[metric]}},select:requestQueueSelect});
      const byId=new Map(rows.map(row=>[row.id,row]));
      const now=new Date();
      return {evaluatedAt:snapshot.evaluatedAt.toISOString(),day:snapshot.day,timeZone:snapshot.timeZone,metric,departmentName:group.departmentName,
        rows:group[metric].flatMap(id=>{const row=byId.get(id);return row?[requestQueueView(row,null,now)]:[];})};
    }));
  }
}
