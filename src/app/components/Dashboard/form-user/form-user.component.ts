import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService, User } from '../../../services/user.service';

@Component({
  selector: 'app-form-user',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-user.component.html',
  styleUrls: ['./form-user.component.css']
})
export class FormUserComponent implements OnInit {

  private userService = inject(UserService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  form!: FormGroup;
  id!: number;
  isEditMode = false;
  isLoading = false;
  isLoadingUser = false;

  ngOnInit(): void {
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefono: [''],
      password: [''] 
    });

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.id = +id;
        this.isEditMode = true;
        // La contraseña no es obligatoria al editar, a menos que se quiera cambiar
        this.form.get('password')?.clearValidators();
        this.form.get('password')?.updateValueAndValidity();
        this.loadUser();
      } else {
        // La contraseña es obligatoria al crear
        this.form.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
        this.form.get('password')?.updateValueAndValidity();
      }
    });
  }

  loadUser() {
    this.isLoadingUser = true;

    this.userService.getUserById(this.id).subscribe({
      next: (user: User) => {
        console.log("Usuario cargado:", user);
        this.form.patchValue({
          nombre: user.nombre,
          email: user.email,
          telefono: user.telefono,
          password: '' // No mostramos la contraseña
        });
        this.isLoadingUser = false;
      },
      error: (err) => {
        console.error("Error cargando usuario:", err);
        this.isLoadingUser = false;
        alert('Error al cargar el usuario');
      }
    });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const userRequest: User = {
      nombre: this.form.value.nombre,
      email: this.form.value.email,
      telefono: this.form.value.telefono,
      password: this.form.value.password
    };

    // Si estamos editando y el password está vacío, lo eliminamos del objeto para no enviarlo (o el backend debe manejarlo)
    // Asumiendo que el backend ignora null/empty en update o lo maneja. 
    // Si el backend requiere password siempre, esto podría fallar si no se envía.
    // Revisando UserRequest.java, es un DTO simple. El servicio backend decidirá.
    // Por seguridad, si es edit y password es vacío, mejor no enviarlo si el backend lo permite, 
    // pero aquí el DTO UserRequest tiene password. Enviaremos lo que hay.

    if (this.isEditMode) {
      this.userService.updateUser(this.id, userRequest).subscribe({
        next: () => {
          this.isLoading = false;
          alert('Usuario actualizado');
          this.router.navigate(['/dashboard/users']);
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Error actualizando:', err);
          alert('Error al actualizar usuario');
        }
      });
    } else {
      this.userService.createUser(userRequest).subscribe({
        next: () => {
          this.isLoading = false;
          alert('Usuario creado exitosamente');
          this.router.navigate(['/dashboard/users']);
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Error creando:', err);
          alert('Error al crear usuario');
        }
      });
    }
  }

  loadingUser() {
    return this.isLoadingUser;
  }

  loading() {
    return this.isLoading;
  }
}
