import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService, User } from '../../../services/user.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-table-user',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './table-user.component.html',
  styleUrls: ['./table-user.component.css']
})
export class TableUserComponent implements OnInit {
  users = signal<User[]>([]);
  deletingIds = signal<number[]>([]);
  loading = signal<boolean>(false);

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.userService.getUsers().subscribe({
      next: (data: User[]) => this.users.set(data),
      error: (err: unknown) => console.error('Error al cargar usuarios:', err)
    });
  }

  isDeleting(id?: number): boolean {
    return id ? this.deletingIds().includes(id) : false;
  }

  eliminarUsuario(id?: number): void {
    if (!id) return;
    const confirmar = confirm('¿Seguro que deseas eliminar este usuario?');
    if (!confirmar) return;

    this.deletingIds.update(ids => [...ids, id]);

    this.userService.deleteUser(id).subscribe({
      next: () => {
        this.users.update(users => users.filter(u => u.id !== id));
        this.deletingIds.update(ids => ids.filter(i => i !== id));
      },
      error: (err: unknown) => {
        console.error('Error al eliminar usuario:', err);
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
    this.userService.exportToExcel().subscribe({
      next: (blob: Blob) => {
        const date = new Date().toISOString().slice(0, 19).replace(/:/g, '-').replace('T', '_');
        this.downloadFile(blob, `usuarios_excel_${date}.xlsx`);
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
    this.userService.exportToPDF().subscribe({
      next: (blob: Blob) => {
        const date = new Date().toISOString().slice(0, 19).replace(/:/g, '-').replace('T', '_');
        this.downloadFile(blob, `usuarios_pdf_${date}.pdf`);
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