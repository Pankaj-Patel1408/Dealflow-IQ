import { Response } from 'express';
import Lead from '../models/Lead.js';
import Developer from '../models/Developer.js';
import { AuthRequest } from '../types/index.js';
import { subDays } from '../utils/dateUtils.js';

export const getStats = async (_req: AuthRequest, res: Response): Promise<void> => {
  const sevenDaysAgo = subDays(new Date(), 7);

  const [
    allLeads,
    stageGroups,
    wonLeads,
    lostLeads,
    lossReasonGroups,
    successFactorGroups,
    inactiveLeads,
    devAvailability,
  ] = await Promise.all([
    Lead.countDocuments({ stage: { $nin: ['Won', 'Lost'] } }),
    Lead.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$stage', count: { $sum: 1 } } },
    ]),
    Lead.countDocuments({ stage: 'Won' }),
    Lead.countDocuments({ stage: 'Lost' }),
    Lead.aggregate<{ _id: string; count: number }>([
      { $match: { stage: 'Lost' } },
      { $group: { _id: '$lostData.reason', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Lead.aggregate<{ _id: string; count: number }>([
      { $match: { stage: 'Won', 'wonData.successFactor': { $exists: true, $ne: '' } } },
      { $group: { _id: '$wonData.successFactor', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    Lead.find({
      stage: { $nin: ['Won', 'Lost'] },
      lastActivityAt: { $lt: sevenDaysAgo },
    })
      .select('clientName company stage lastActivityAt')
      .limit(10),
    Developer.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$availability', count: { $sum: 1 } } },
    ]),
  ]);

  const totalClosed = wonLeads + lostLeads;
  const conversionRate = totalClosed > 0 ? Math.round((wonLeads / totalClosed) * 100) : 0;

  const stageMap = Object.fromEntries(stageGroups.map((g) => [g._id, g.count]));
  const devMap = Object.fromEntries(devAvailability.map((g) => [g._id, g.count]));

  res.json({
    activeLeads: allLeads,
    conversionRate,
    wonLeads,
    lostLeads,
    stageDistribution: stageMap,
    lossReasons: lossReasonGroups.map((g) => ({ reason: g._id, count: g.count })),
    successFactors: successFactorGroups.map((g) => ({ factor: g._id, count: g.count })),
    inactiveLeads,
    developerAvailability: devMap,
  });
};
