
export interface Ticket {
    _id?: string;
    student: any;
    event: any;
    reservation: string;
    ticketNumber: string;
    issueDate: Date;
    status: 'valid' | 'cancelled';
  }
  