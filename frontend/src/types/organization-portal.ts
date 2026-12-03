/** Shapes returned by the organization-facing endpoints. */

export interface RequestPatient {
  id?: number;
  name: string;
  age: number;
  gender?: "MALE" | "FEMALE";
  city?: string;
  Phone?: string;
  disability_type: string;
  disability_percentage: number;
  medical_reports_url?: string;
}

export interface OrgRequest {
  id: number;
  status: string;
  created_at: string;
  updated_at?: string;
  organization_id?: number | null;
  inventory_id?: number | null;
  patient: RequestPatient;
}

export interface InventoryItem {
  id: number;
  name: string;
  details?: Record<string, unknown> | null;
  quantity: number;
  is_granted: boolean;
  updated_at: string;
  requests?: { patient?: { name: string } }[];
}

export interface OrgCampaign {
  id: number;
  image: string;
  imageUrl?: string;
  title: string;
  description: string;
  target_amount: number;
  collected_amount: number;
  start_date: string;
  end_date: string;
  status: string;
}
