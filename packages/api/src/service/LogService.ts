import { Provide, Scope, ScopeEnum } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { OperationLog } from '../entity/OperationLog.entity';
import { OperationLogDTO } from '@wudong/shared';

@Provide()
@Scope(ScopeEnum.Singleton)
export class LogService {
  @InjectEntityModel(OperationLog)
  private logRepo: Repository<OperationLog>;

  async list(page = 1, pageSize = 20): Promise<{ list: OperationLogDTO[]; total: number }> {
    const [logs, total] = await this.logRepo.findAndCount({
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: { createdAt: 'DESC' },
    });
    return {
      list: logs.map(l => ({
        id: l.id,
        operatorId: l.operatorId,
        operatorName: l.operatorName,
        action: l.action,
        module: l.module,
        targetId: l.targetId,
        detail: l.detail,
        ip: l.ip,
        createdAt: l.createdAt.toISOString(),
      })),
      total,
    };
  }

  async create(data: Partial<OperationLog>): Promise<void> {
    await this.logRepo.save(this.logRepo.create(data));
  }
}
