import { Component, OnInit } from '@angular/core';
import { ToastService, ToastOptions, ToastType } from '../toast.service';

interface ToastWithState extends ToastOptions {
  state: 'entering' | 'visible' | 'leaving';
}

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css']
})
export class ToastComponent implements OnInit {

  toasts: ToastWithState[] = [];

  constructor(private toastService: ToastService) { }

  ngOnInit() {
    this.toastService.toasts$.subscribe(toast => {
      const toastWithState: ToastWithState = { ...toast, state: 'entering' };
      this.toasts.push(toastWithState);
      
      setTimeout(() => toastWithState.state = 'visible', 10);
      setTimeout(() => this.removeToast(toastWithState), toast.duration || 3000);
    });
  }

  removeToast(toast: ToastWithState) {
    toast.state = 'leaving';
    setTimeout(() => this.toasts = this.toasts.filter(t => t !== toast), 300);
  }

  getTitle(type: ToastType): string {
    const titles = {
      success: 'Success',
      error: 'Error',
      warning: 'Warning',
      info: 'Informational'
    };
    return titles[type] || 'Notification';
  }
}
