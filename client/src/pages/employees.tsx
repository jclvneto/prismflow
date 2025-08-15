import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Employee } from "@shared/schema";
import { Plus, Edit, Camera, Trash2, Users } from "lucide-react";
import AddEmployeeModal from "@/components/modals/add-employee-modal";
import PhotoUploadModal from "@/components/modals/photo-upload-modal";

export default function Employees() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: employees, isLoading } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const deleteEmployeeMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/employees/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Erro ao deletar funcionário");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      toast({
        title: "Funcionário removido",
        description: "Funcionário foi removido com sucesso.",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro ao remover funcionário.",
      });
    },
  });

  const handleDeleteEmployee = (employee: Employee) => {
    if (confirm(`Tem certeza que deseja remover ${employee.name}?`)) {
      deleteEmployeeMutation.mutate(employee.id);
    }
  };

  const handleOpenPhotoModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowPhotoModal(true);
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="text-white">Carregando funcionários...</div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 md:mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Funcionários</h1>
          <p className="text-slate-400">Gerencie sua equipe e fotos de reconhecimento</p>
        </div>
        <Button
          onClick={() => setShowAddModal(true)}
          className="gradient-primary text-white font-semibold hover-glow transition-all duration-200 w-full sm:w-auto"
          data-testid="button-add-employee"
        >
          <Plus className="w-5 h-5 mr-2" />
          <span className="block sm:inline">Adicionar Funcionário</span>
        </Button>
      </div>
      
      {/* Employee Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6" data-testid="employees-grid">
        {employees && employees.length > 0 ? (
          employees.map((employee) => (
            <Card key={employee.id} className="glass hover-glow transition-all duration-200 border-slate-600">
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold">
                    {employee.name.charAt(0).toUpperCase()}
                  </div>
                  <h3 className="text-white font-semibold text-lg" data-testid={`employee-name-${employee.id}`}>
                    {employee.name}
                  </h3>
                  <p className="text-slate-400 text-sm mb-2">{employee.role}</p>
                  <p className="text-slate-500 text-xs mb-4">{employee.email}</p>
                  
                  <div className="flex items-center justify-center space-x-2 mb-4">
                    <Badge variant={employee.isActive ? "default" : "secondary"} className={employee.isActive ? "bg-accent" : ""}>
                      {employee.isActive ? "Ativo" : "Inativo"}
                    </Badge>
                    {employee.photos && employee.photos.length > 0 && (
                      <Badge variant="outline" className="text-xs">
                        {employee.photos.length} foto{employee.photos.length !== 1 ? 's' : ''}
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 glass-dark text-slate-300 border-slate-600 hover:bg-slate-600"
                      data-testid={`button-edit-${employee.id}`}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleOpenPhotoModal(employee)}
                      className="bg-purple-500 bg-opacity-20 text-purple-400 border border-purple-500 border-opacity-30 hover:bg-purple-500 hover:bg-opacity-30"
                      data-testid={`button-photos-${employee.id}`}
                    >
                      <Camera className="w-4 h-4 mr-1" />
                      Fotos
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteEmployee(employee)}
                      className="border-red-500 border-opacity-30 text-red-400 hover:bg-red-500 hover:bg-opacity-20"
                      data-testid={`button-delete-${employee.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <div className="glass rounded-2xl p-8 max-w-md mx-auto">
              <div className="w-16 h-16 bg-slate-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Users className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Nenhum funcionário cadastrado</h3>
              <p className="text-slate-400 mb-6">Comece adicionando seu primeiro funcionário para usar o sistema de reconhecimento facial.</p>
              <Button
                onClick={() => setShowAddModal(true)}
                className="gradient-primary text-white font-semibold hover-glow transition-all duration-200"
                data-testid="button-add-first-employee"
              >
                <Plus className="w-5 h-5 mr-2" />
                Adicionar Primeiro Funcionário
              </Button>
            </div>
          </div>
        )}
      </div>

      <AddEmployeeModal
        open={showAddModal}
        onOpenChange={setShowAddModal}
      />

      <PhotoUploadModal
        open={showPhotoModal}
        onOpenChange={setShowPhotoModal}
        employee={selectedEmployee}
      />
    </div>
  );
}
