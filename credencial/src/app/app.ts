import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Camera, CameraDirection } from '@capacitor/camera';
import {
  IonApp, IonAvatar, IonButton, IonCard, IonCardContent, IonContent, IonHeader,
  IonInput, IonItem, IonList, IonNote, IonSelect, IonSelectOption, IonTitle, IonToolbar,
} from '@ionic/angular';
import { Almacen, type Membresia } from './servicios/almacen';

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule, IonApp, IonHeader, IonToolbar, IonTitle, IonContent,
    IonList, IonItem, IonInput, IonSelect, IonSelectOption, IonButton,
    IonAvatar, IonCard, IonCardContent, IonNote,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly almacen = inject(Almacen);
  protected readonly foto = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    membresia: ['basica' as Membresia, Validators.required],
  });

  async ngOnInit(): Promise<void> {
    try {
      await this.almacen.cargar();
    } catch {
      this.aviso.set('No se pudo recuperar la credencial guardada.');
    }
  }

  protected async tomarFoto(): Promise<void> {
    this.aviso.set(null);
    try {
      const resultado = await Camera.takePhoto({
        quality: 70,
        targetWidth: 480,
        targetHeight: 480,
        cameraDirection: CameraDirection.Front,
      });

      if (resultado.thumbnail) {
        const imagen = resultado.thumbnail;
        this.foto.set(imagen.startsWith('data:') ? imagen : `data:image/jpeg;base64,${imagen}`);
      } else {
        this.aviso.set('No se pudo obtener la fotografÃ­a. Intenta nuevamente.');
      }
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : String(error);
      if (!/cancel|cancelled|canceled/i.test(mensaje)) {
        this.aviso.set(`No se pudo abrir la cÃ¡mara: ${mensaje}`);
      }
    }
  }

  protected async guardar(): Promise<void> {
    this.aviso.set(null);
    const nombre = this.form.controls.nombre.value.trim();
    if (this.form.invalid || nombre.length < 3) {
      if (nombre.length < 3) this.form.controls.nombre.setErrors({ minlength: true });
      this.form.markAllAsTouched();
      return;
    }

    try {
      await this.almacen.guardar({
        nombre,
        membresia: this.form.controls.membresia.value,
        foto: this.foto(),
      });
    } catch {
      this.aviso.set('No se pudo guardar la credencial. Intenta nuevamente.');
    }
  }

  protected async borrar(): Promise<void> {
    this.aviso.set(null);
    try {
      await this.almacen.borrar();
      this.form.reset();
      this.foto.set(null);
    } catch {
      this.aviso.set('No se pudo borrar la credencial.');
    }
  }
}
