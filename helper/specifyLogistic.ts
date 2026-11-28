import { LogisticType } from "brancy/models/enums";

export function specifyLogistic(id: number | null): string {
  switch (id) {
    case LogisticType.IRPost_Pishtaz:
    case LogisticType.IRPost_Gateway_Pishtaz:
      return "pishtaz";
    case LogisticType.IRPost_Special:
      return "post";
    case LogisticType.IRPost_Tipax:
      return "tipax";
    default:
      return "--";
  }
}
