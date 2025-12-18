import { Component, OnInit } from '@angular/core';
import { ToastService, ToastOptions } from '../toast.service';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css']
})
export class ToastComponent implements OnInit {

  toasts: ToastOptions[] = [];

  constructor(private toastService: ToastService) { }

  ngOnInit() {
    this.toastService.toasts$.subscribe(toast => {
      this.toasts.push(toast);
      setTimeout(() => this.removeToast(toast), toast.duration || 3000);
    });
  }

  removeToast(toast: ToastOptions) {
    this.toasts = this.toasts.filter(t => t !== toast);
  }

}
