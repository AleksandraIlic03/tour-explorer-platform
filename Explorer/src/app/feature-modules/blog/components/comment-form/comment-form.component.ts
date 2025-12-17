import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { BlogComment } from '../../models/blog-comment.model';

@Component({
  selector: 'app-comment-form',
  templateUrl: './comment-form.component.html',
  styleUrls: ['./comment-form.component.css']
})
export class CommentFormComponent implements OnChanges {
  @Input() comment: BlogComment | null = null;
  @Output() commentSubmitted = new EventEmitter<{ text: string }>();
  @Output() cancelled = new EventEmitter<void>();

  formData = {
    text: ''
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['comment'] && this.comment) {
      this.formData.text = this.comment.text || '';
    } else if (changes['comment'] && !this.comment) {
      this.resetForm();
    }
  }

  onSubmit(): void {
    if (!this.formData.text.trim()) {
      alert('Komentar ne može biti prazan.');
      return;
    }

    this.commentSubmitted.emit({ text: this.formData.text });
    this.resetForm();
  }

  onCancel(): void {
    this.cancelled.emit();
    this.resetForm();
  }

  resetForm(): void {
    this.formData.text = '';
  }

  isEditing(): boolean {
    return this.comment !== null;
  }
}
