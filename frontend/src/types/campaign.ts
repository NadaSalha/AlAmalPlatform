/** Campaign shape shared by the public site and the donor portal. */
export interface CampaignSummary {
  id: number;
  title: string;
  description: string;
  image: string | null;
  target_amount: number;
  collected_amount: number;
  start_date?: string;
  end_date?: string;
  status: "ACTIVE" | "COMPLETED" | "CANCELED";
  organization?: {
    id: number;
    name: string;
    type?: string;
    phone?: string;
  };
}

export interface PublicStats {
  organizations: number;
  activeCampaigns: number;
  completedRequests: number;
  totalRaised: number;
  donations: number;
}
