export type Person = { id: number; firstName: string; lastName: string };

export type Department = {
  id: number;
  name: string;
  location: string;
  employeeCount: number;
  deviceCount: number;
};

export type Employee = Person & {
  email: string;
  departmentId: number;
  department: { id: number; name: string; location: string };
  _count: { devices: number };
};

export type Device = {
  id: number;
  serialNumber: string;
  type: string;
  price: number;
  purchaseDate: string;
  employeeId: number | null;
  employee: Person | null;
};

export type EmployeeDetails = Omit<Employee, '_count'> & { devices: Device[] };

export type Assignment = {
  id: number;
  assignedAt: string;
  returnedAt: string | null;
  employee: Person;
};

export type Activity = Assignment & { device: Pick<Device, 'id' | 'serialNumber' | 'type'> };

export type DashboardStats = {
  totalDevices: number;
  totalEmployees: number;
  totalValue: number;
  devicesInStock: number;
  byCategory: Array<{ category: string; count: number }>;
  valueByDepartment: Array<{ department: string; value: number }>;
};

export type Page<T> = { data: T[]; total: number; page: number; pageSize: number };

export type ListParams = {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
} & Record<string, string | number | undefined>;

export type AuthUser = { id: number; email: string; name: string };
