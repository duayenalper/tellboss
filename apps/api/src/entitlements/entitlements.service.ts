import { Injectable } from '@nestjs/common'
import {
  FeatureFlag,
  PlanId,
  Vertical,
  featuresFor,
  hasFeature,
} from '@tellboss/domain'

@Injectable()
export class EntitlementsService {
  forVenue(plan: PlanId, vertical: Vertical): ReadonlySet<FeatureFlag> {
    return featuresFor(plan, vertical)
  }

  assert(plan: PlanId, vertical: Vertical, feature: FeatureFlag): boolean {
    return hasFeature(plan, vertical, feature)
  }
}
