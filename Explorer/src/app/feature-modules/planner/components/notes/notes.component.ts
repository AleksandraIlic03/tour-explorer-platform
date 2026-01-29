import { Component, OnInit } from '@angular/core';
import { NoteService } from '../../services/note.service';
import { Note } from '../../model/note.model';

@Component({
  selector: 'app-notes',
  templateUrl: './notes.component.html',
  styleUrls: ['./notes.component.css'],
})
export class NotesComponent implements OnInit {
  notes: Note[] = [];
  selectedNote?: Note;
  isExpanded = false;
  isEdit = false;
  showLocationInput = false;

  constructor(private noteService: NoteService) {}

  ngOnInit(): void {
    this.loadNotes();
  }

  loadNotes(): void {
    this.noteService.getMyNotes().subscribe({
      next: (notes) => this.notes = notes.map(note => ({ ...note, date: this.formatTimestamp(note.createdAt) })),
    });
  }

  addNote(): void {
    this.selectedNote = { id: 0, name: '', content: '', city: '', country: '' } as Note;
    this.isExpanded = true;
    this.showLocationInput = false;
  }

  selectNote(note: Note): void {
    this.selectedNote = note;
    this.isExpanded = true;
    this.isEdit = true;
    this.showLocationInput = false;
  }

  closeNote(): void {
    this.isExpanded = false;
    this.selectedNote = undefined;
    this.isEdit = false;
    this.showLocationInput = false;
    this.loadNotes();
  }

  saveNote(): void {
    if (!this.selectedNote) return;

    if (!this.isEdit) {
        if (!this.selectedNote.content && !this.selectedNote.name) {
            this.closeNote();
            return;
        }
        this.noteService.createNote(this.selectedNote).subscribe(() => this.closeNote());
    }
    else if (!this.selectedNote.content && !this.selectedNote.name)
      this.deleteNote();
    else
      this.noteService.updateNote(this.selectedNote.id, this.selectedNote).subscribe(() => this.closeNote());    
  }

  deleteNote(): void {
    if (!this.selectedNote?.id) return;
    
    this.noteService.deleteNote(this.selectedNote.id).subscribe(() => this.closeNote());
    this.closeNote();
  }

  toggleLocationInput(): void {
    this.showLocationInput = !this.showLocationInput;
  }

  hasLocation(): boolean {
    return !!(this.selectedNote?.city || this.selectedNote?.country);
  }

  formatTimestamp(ts: string): string {
    const d = new Date(ts);
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}. ` + `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
}
