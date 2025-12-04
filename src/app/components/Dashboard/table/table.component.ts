import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService, Task } from '../../../services/task.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './table.component.html',
  styleUrls: ['./table.component.css']
})
export class TableComponent implements OnInit {
  tasks = signal<Task[]>([]);
  deletingIds = signal<number[]>([]);
  loading = signal<boolean>(false);

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.cargarTareas();
  }

  cargarTareas(): void {
    this.taskService.getTasks().subscribe({
      next: (data: Task[]) => this.tasks.set(data),
      error: (err: unknown) => console.error('Error al cargar tareas:', err)
    });
  }

  isDeleting(id?: number): boolean {
    return id ? this.deletingIds().includes(id) : false;
  }

  eliminarTarea(id?: number): void {
    if (!id) return;
    const confirmar = confirm('¿Seguro que deseas eliminar esta tarea?');
    if (!confirmar) return;

    this.deletingIds.update(ids => [...ids, id]);

    this.taskService.deleteTask(id).subscribe({
      next: () => {
        this.tasks.update(tasks => tasks.filter(t => t.id !== id));
        this.deletingIds.update(ids => ids.filter(i => i !== id));
      },
      error: (err: unknown) => {
        console.error('Error al eliminar tarea:', err);
        this.deletingIds.update(ids => ids.filter(i => i !== id));
      }
    });
  }

  private downloadFile(blob: Blob, filename: string): void {
    // Crear un enlace temporal para la descarga
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    
    // Limpiar
    setTimeout(() => {
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }, 100);
  }

  exportExcel(): void {
    this.loading.set(true);
    this.taskService.exportToExcel().subscribe({
      next: (blob: Blob) => {
        const date = new Date().toISOString().slice(0, 19).replace(/:/g, '-').replace('T', '_');
        this.downloadFile(blob, `tareas_excel_${date}.xlsx`);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al exportar Excel', err);
        this.loading.set(false);
        alert('Error al exportar a Excel. Verifique la consola para más detalles.');
      }
    });
  }

  exportPDF(): void {
    this.loading.set(true);
    this.taskService.exportToPDF().subscribe({
      next: (blob: Blob) => {
        const date = new Date().toISOString().slice(0, 19).replace(/:/g, '-').replace('T', '_');
        this.downloadFile(blob, `tareas_pdf_${date}.pdf`);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al exportar PDF', err);
        this.loading.set(false);
        alert('Error al exportar a PDF. Verifique la consola para más detalles.');
      }
    });
  }
} 