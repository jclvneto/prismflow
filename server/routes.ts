import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, insertEmployeeSchema, insertTimeRecordSchema, insertSettingsSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication routes
  app.post("/api/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const manager = await storage.getManagerByEmail(email);
      if (!manager) {
        return res.status(401).json({ message: "Email ou senha inválidos" });
      }
      
      const isValidPassword = await bcrypt.compare(password, manager.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Email ou senha inválidos" });
      }
      
      // In a real app, you'd use JWT tokens
      res.json({ 
        manager: { 
          id: manager.id, 
          email: manager.email, 
          name: manager.name 
        } 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Dashboard metrics
  app.get("/api/dashboard/metrics", async (req, res) => {
    try {
      const employees = await storage.getEmployees();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const todayRecords = await storage.getTimeRecords({
        startDate: today,
        endDate: tomorrow
      });
      
      const presentToday = new Set(
        todayRecords
          .filter(r => r.type === 'check-in')
          .map(r => r.employeeId)
      ).size;
      
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      
      const weekRecords = await storage.getTimeRecords({
        startDate: weekStart,
        endDate: tomorrow
      });
      
      // Calculate hours worked this week (simplified)
      const hoursWorked = weekRecords.length * 0.5; // Rough estimate
      
      res.json({
        totalEmployees: employees.length,
        presentToday,
        recognitionsToday: todayRecords.length,
        hoursWorked: Math.round(hoursWorked)
      });
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar métricas" });
    }
  });

  // Recent activity
  app.get("/api/dashboard/activity", async (req, res) => {
    try {
      const records = await storage.getTimeRecords();
      const employees = await storage.getEmployees();
      const employeeMap = new Map(employees.map(e => [e.id, e]));
      
      const recentActivity = records.slice(0, 10).map(record => {
        const employee = employeeMap.get(record.employeeId);
        return {
          id: record.id,
          employee: employee ? {
            name: employee.name,
            role: employee.role
          } : null,
          type: record.type,
          timestamp: record.timestamp,
          isManual: record.isManual
        };
      });
      
      res.json(recentActivity);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar atividade recente" });
    }
  });

  // Employee routes
  app.get("/api/employees", async (req, res) => {
    try {
      const employees = await storage.getEmployees();
      res.json(employees);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar funcionários" });
    }
  });

  app.post("/api/employees", async (req, res) => {
    try {
      const employeeData = insertEmployeeSchema.parse(req.body);
      const employee = await storage.createEmployee(employeeData);
      res.status(201).json(employee);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao criar funcionário" });
    }
  });

  app.put("/api/employees/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const employee = await storage.updateEmployee(id, updateData);
      
      if (!employee) {
        return res.status(404).json({ message: "Funcionário não encontrado" });
      }
      
      res.json(employee);
    } catch (error) {
      res.status(500).json({ message: "Erro ao atualizar funcionário" });
    }
  });

  app.delete("/api/employees/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteEmployee(id);
      
      if (!success) {
        return res.status(404).json({ message: "Funcionário não encontrado" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Erro ao deletar funcionário" });
    }
  });

  // Photo upload simulation
  app.post("/api/employees/:id/photos", async (req, res) => {
    try {
      const { id } = req.params;
      const { photos } = req.body;
      
      const employee = await storage.getEmployee(id);
      if (!employee) {
        return res.status(404).json({ message: "Funcionário não encontrado" });
      }
      
      const updatedEmployee = await storage.updateEmployee(id, { 
        photos: [...(employee.photos || []), ...photos] 
      });
      
      res.json(updatedEmployee);
    } catch (error) {
      res.status(500).json({ message: "Erro ao fazer upload das fotos" });
    }
  });

  // Face recognition simulation
  app.post("/api/recognition/analyze", async (req, res) => {
    try {
      // Simulate face recognition processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const employees = await storage.getEmployees();
      const activeEmployees = employees.filter(e => e.isActive && e.photos && e.photos.length > 0);
      
      if (activeEmployees.length === 0) {
        return res.json({
          success: false,
          message: "Nenhum funcionário com fotos cadastradas"
        });
      }
      
      // Simulate recognition result
      const randomEmployee = activeEmployees[Math.floor(Math.random() * activeEmployees.length)];
      const confidence = Math.floor(Math.random() * 20) + 80; // 80-99%
      
      res.json({
        success: true,
        employee: randomEmployee,
        confidence
      });
    } catch (error) {
      res.status(500).json({ message: "Erro no reconhecimento facial" });
    }
  });

  // Time record routes
  app.get("/api/records", async (req, res) => {
    try {
      const { employeeId, startDate, endDate, type } = req.query;
      
      const filters: any = {};
      if (employeeId) filters.employeeId = employeeId as string;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);
      if (type) filters.type = type as string;
      
      const records = await storage.getTimeRecords(filters);
      const employees = await storage.getEmployees();
      const employeeMap = new Map(employees.map(e => [e.id, e]));
      
      const recordsWithEmployees = records.map(record => ({
        ...record,
        employee: employeeMap.get(record.employeeId)
      }));
      
      res.json(recordsWithEmployees);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar registros" });
    }
  });

  app.post("/api/records", async (req, res) => {
    try {
      const recordData = insertTimeRecordSchema.parse(req.body);
      const record = await storage.createTimeRecord(recordData);
      res.status(201).json(record);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao criar registro" });
    }
  });

  // Export routes
  app.get("/api/records/export/csv", async (req, res) => {
    try {
      const records = await storage.getTimeRecords();
      const employees = await storage.getEmployees();
      const employeeMap = new Map(employees.map(e => [e.id, e]));
      
      let csv = "Nome,Cargo,Data,Hora,Tipo,Confiança,Local\n";
      
      records.forEach(record => {
        const employee = employeeMap.get(record.employeeId);
        const date = new Date(record.timestamp!);
        csv += `"${employee?.name || 'N/A'}","${employee?.role || 'N/A'}","${date.toLocaleDateString('pt-BR')}","${date.toLocaleTimeString('pt-BR')}","${record.type}","${record.confidence || 'N/A'}","${record.location || 'N/A'}"\n`;
      });
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=registros.csv');
      res.send(csv);
    } catch (error) {
      res.status(500).json({ message: "Erro ao exportar CSV" });
    }
  });

  // Settings routes
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar configurações" });
    }
  });

  app.put("/api/settings", async (req, res) => {
    try {
      const settingsData = insertSettingsSchema.parse(req.body);
      const settings = await storage.updateSettings(settingsData);
      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao atualizar configurações" });
    }
  });

  // Subscription routes
  app.get("/api/subscription", async (req, res) => {
    try {
      const subscription = await storage.getSubscription();
      res.json(subscription);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar assinatura" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
