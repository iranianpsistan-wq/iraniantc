export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  role: "customer" | "admin";
  createdAt: string;
  company?: string;
  address?: string;
  preferredTime?: "morning" | "evening" | "any";
}

export type DeviceType = "CCTV Camera" | "Burglar Alarm" | "Both";
export type TicketStatus = "pending" | "in_progress" | "resolved";
export type SeverityLevel = "low" | "medium" | "high" | "critical";

export interface Ticket {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  deviceType: DeviceType;
  brandModel: string;
  title: string;
  description: string;
  status: TicketStatus;
  severity: SeverityLevel;
  location: string;
  createdAt: string;
  updatedAt: string;
  lastMessage?: string;
  aiTroubleshooting?: string;
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  senderId: string;
  senderName: string;
  senderRole: "customer" | "admin";
  message: string;
  createdAt: string;
}

export interface NotificationSettings {
  managerEmail: string;
  telegramBotToken: string;
  telegramChatId: string;
  discordWebhookUrl: string;
  smsSimulatedNumber: string;
  webPushEnabled: boolean;
}

export interface SimulatedAlert {
  id: string;
  ticketId: string;
  title: string;
  customerName: string;
  description: string;
  severity: string;
  timestamp: string;
  status: "unread" | "read";
}
