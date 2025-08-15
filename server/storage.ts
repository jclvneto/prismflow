import { type Manager, type InsertManager, type Employee, type InsertEmployee, type TimeRecord, type InsertTimeRecord, type Settings, type InsertSettings, type Subscription, type InsertSubscription } from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";

export interface IStorage {
  // Managers
  getManager(id: string): Promise<Manager | undefined>;
  getManagerByEmail(email: string): Promise<Manager | undefined>;
  createManager(manager: InsertManager): Promise<Manager>;
  
  // Employees
  getEmployees(): Promise<Employee[]>;
  getEmployee(id: string): Promise<Employee | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, employee: Partial<Employee>): Promise<Employee | undefined>;
  deleteEmployee(id: string): Promise<boolean>;
  
  // Time Records
  getTimeRecords(filters?: { employeeId?: string; startDate?: Date; endDate?: Date; type?: string }): Promise<TimeRecord[]>;
  createTimeRecord(record: InsertTimeRecord): Promise<TimeRecord>;
  
  // Settings
  getSettings(): Promise<Settings>;
  updateSettings(settings: Partial<Settings>): Promise<Settings>;
  
  // Subscription
  getSubscription(): Promise<Subscription>;
  updateSubscription(subscription: Partial<Subscription>): Promise<Subscription>;
}

export class MemStorage implements IStorage {
  private managers: Map<string, Manager>;
  private employees: Map<string, Employee>;
  private timeRecords: Map<string, TimeRecord>;
  private settings: Settings;
  private subscription: Subscription;

  constructor() {
    this.managers = new Map();
    this.employees = new Map();
    this.timeRecords = new Map();
    
    // Initialize default settings
    this.settings = {
      id: randomUUID(),
      confidenceThreshold: 85,
      allowManualEntry: true,
      workStartTime: "08:00",
      workEndTime: "18:00",
      requireLocation: true,
      companyName: "Minha Empresa LTDA",
      mainAddress: "Rua das Empresas, 123\nCentro, São Paulo - SP\n01234-567",
    };
    
    // Initialize default subscription
    this.subscription = {
      id: randomUUID(),
      plan: "pro",
      status: "active",
      maxEmployees: 50,
      maxRecognitions: 5000,
      currentEmployees: 0,
      currentRecognitions: 0,
      nextBilling: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      createdAt: new Date(),
    };
    
    this.initializeDefaultData();
  }

  private async initializeDefaultData() {
    // Create default managers
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const defaultManager: Manager = {
      id: randomUUID(),
      email: "gestor@empresa.com",
      password: hashedPassword,
      name: "João Silva",
      createdAt: new Date(),
    };
    this.managers.set(defaultManager.id, defaultManager);

    const adminManager: Manager = {
      id: randomUUID(),
      email: "admin@empresa.com", 
      password: hashedPassword,
      name: "Administrador",
      createdAt: new Date(),
    };
    this.managers.set(adminManager.id, adminManager);

    // Create demo employees
    const employees = [
      {
        name: "Maria Silva",
        email: "maria@empresa.com",
        cpf: "123.456.789-00",
        department: "Vendas", 
        position: "Vendedora",
      },
      {
        name: "João Santos",
        email: "joao@empresa.com",
        cpf: "987.654.321-00",
        department: "TI",
        position: "Desenvolvedor",
      },
      {
        name: "Ana Costa",
        email: "ana@empresa.com", 
        cpf: "456.789.123-00",
        department: "Marketing",
        position: "Analista",
      },
      {
        name: "Carlos Oliveira",
        email: "carlos@empresa.com",
        cpf: "321.654.987-00", 
        department: "RH",
        position: "Coordenador",
      },
    ];

    employees.forEach((emp) => {
      const employee: Employee = {
        id: randomUUID(),
        name: emp.name,
        email: emp.email,
        cpf: emp.cpf,
        department: emp.department,
        position: emp.position,
        photoUrl: null,
        faceEmbedding: null,
        isActive: true,
        createdAt: new Date(),
      };
      this.employees.set(employee.id, employee);
    });

    // Create demo time records
    const employeeIds = Array.from(this.employees.keys());
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const timeRecords = [
      {
        employeeId: employeeIds[0],
        type: "check-in" as const,
        timestamp: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8, 30),
        confidence: 0.95,
      },
      {
        employeeId: employeeIds[0], 
        type: "check-out" as const,
        timestamp: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 17, 45),
        confidence: 0.92,
      },
      {
        employeeId: employeeIds[1],
        type: "check-in" as const, 
        timestamp: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 9, 0),
        confidence: 0.88,
      },
      {
        employeeId: employeeIds[2],
        type: "check-in" as const,
        timestamp: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8, 15),
        confidence: 0.91,
      },
    ];

    timeRecords.forEach((record) => {
      const timeRecord: TimeRecord = {
        id: randomUUID(),
        employeeId: record.employeeId,
        type: record.type,
        timestamp: record.timestamp,
        confidence: record.confidence,
        location: "Escritório Principal",
        device: "Camera 01", 
        isManual: false,
        justification: null,
        createdAt: new Date(),
      };
      this.timeRecords.set(timeRecord.id, timeRecord);
    });

    // Update subscription counters
    this.subscription.currentEmployees = this.employees.size;
    this.subscription.currentRecognitions = this.timeRecords.size;
  }

  // Manager methods
  async getManager(id: string): Promise<Manager | undefined> {
    return this.managers.get(id);
  }

  async getManagerByEmail(email: string): Promise<Manager | undefined> {
    return Array.from(this.managers.values()).find(
      (manager) => manager.email === email,
    );
  }

  async createManager(insertManager: InsertManager): Promise<Manager> {
    const hashedPassword = await bcrypt.hash(insertManager.password, 10);
    const id = randomUUID();
    const manager: Manager = {
      ...insertManager,
      id,
      password: hashedPassword,
      createdAt: new Date(),
    };
    this.managers.set(id, manager);
    return manager;
  }

  // Employee methods
  async getEmployees(): Promise<Employee[]> {
    return Array.from(this.employees.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getEmployee(id: string): Promise<Employee | undefined> {
    return this.employees.get(id);
  }

  async createEmployee(insertEmployee: InsertEmployee): Promise<Employee> {
    const id = randomUUID();
    const employee: Employee = {
      ...insertEmployee,
      id,
      isActive: true,
      photos: [],
      createdAt: new Date(),
    };
    this.employees.set(id, employee);
    
    // Update subscription employee count
    this.subscription.currentEmployees = this.employees.size;
    
    return employee;
  }

  async updateEmployee(id: string, updateData: Partial<Employee>): Promise<Employee | undefined> {
    const employee = this.employees.get(id);
    if (!employee) return undefined;
    
    const updatedEmployee = { ...employee, ...updateData };
    this.employees.set(id, updatedEmployee);
    return updatedEmployee;
  }

  async deleteEmployee(id: string): Promise<boolean> {
    const deleted = this.employees.delete(id);
    if (deleted) {
      this.subscription.currentEmployees = this.employees.size;
    }
    return deleted;
  }

  // Time Record methods
  async getTimeRecords(filters?: { employeeId?: string; startDate?: Date; endDate?: Date; type?: string }): Promise<TimeRecord[]> {
    let records = Array.from(this.timeRecords.values());
    
    if (filters?.employeeId) {
      records = records.filter(r => r.employeeId === filters.employeeId);
    }
    
    if (filters?.startDate) {
      records = records.filter(r => new Date(r.timestamp!) >= filters.startDate!);
    }
    
    if (filters?.endDate) {
      records = records.filter(r => new Date(r.timestamp!) <= filters.endDate!);
    }
    
    if (filters?.type) {
      records = records.filter(r => r.type === filters.type);
    }
    
    return records.sort((a, b) => 
      new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime()
    );
  }

  async createTimeRecord(insertRecord: InsertTimeRecord): Promise<TimeRecord> {
    const id = randomUUID();
    const record: TimeRecord = {
      ...insertRecord,
      id,
      timestamp: new Date(),
      createdAt: new Date(),
      confidence: insertRecord.confidence || null,
      location: insertRecord.location || null,
      device: insertRecord.device || null,
      isManual: insertRecord.isManual || false,
      justification: insertRecord.justification || null,
    };
    this.timeRecords.set(id, record);
    
    // Update subscription recognition count
    if (this.subscription.currentRecognitions !== null) {
      this.subscription.currentRecognitions += 1;
    }
    
    return record;
  }

  // Settings methods
  async getSettings(): Promise<Settings> {
    return this.settings;
  }

  async updateSettings(updateData: Partial<Settings>): Promise<Settings> {
    this.settings = { ...this.settings, ...updateData };
    return this.settings;
  }

  // Subscription methods
  async getSubscription(): Promise<Subscription> {
    return this.subscription;
  }

  async updateSubscription(updateData: Partial<Subscription>): Promise<Subscription> {
    this.subscription = { ...this.subscription, ...updateData };
    return this.subscription;
  }
}

export const storage = new MemStorage();
