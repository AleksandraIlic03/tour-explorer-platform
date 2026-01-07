import { Component, Input, OnInit, AfterViewChecked, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { ClubMessageService } from '../../services/club-message.service';
import { ClubMessageModel, CreateClubMessageDto, UpdateClubMessageDto, ResourceType } from '../../models/club-message.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/env/environment';
import { Observable, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, map } from 'rxjs/operators';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-club-messages',
  templateUrl: './club-messages.component.html',
  styleUrls: ['./club-messages.component.css']
})
export class ClubMessagesComponent implements OnInit, AfterViewChecked {
  @Input() clubId?: number;
  @Input() isOwner: boolean = false;
  @Input() isMember: boolean = false;
  @Input() clubOwnerId: number = 0;
  @ViewChild('messagesContainer') private messagesContainer?: ElementRef;

  messages: ClubMessageModel[] = [];
  messageForm: FormGroup;
  editingMessage: ClubMessageModel | null = null;
  currentUserId: number = 0;
  isLoading: boolean = false;
  showMessageForm: boolean = false;
  showResourceSelector: boolean = false;
  usernames: Map<number, string> = new Map();
  
  // Resource selection
  tours: any[] = [];
  blogPosts: any[] = [];
  filteredResources: any[] = [];
  resourceSearchTerm: string = '';
  selectedAttachment: any = null;
  
  resourceTypes = [
    { value: ResourceType.None, label: 'None' },
    { value: ResourceType.Tour, label: 'Tour' },
    { value: ResourceType.BlogPost, label: 'Blog Post' }
  ];
  
  // Cache for resource info
  resourceInfoCache: Map<string, any> = new Map();
  private needsScroll: boolean = false;

  constructor(
    private clubMessageService: ClubMessageService,
    private authService: AuthService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private http: HttpClient,
    private profileService: ProfileService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.messageForm = this.fb.group({
      content: ['', [Validators.required, Validators.maxLength(280)]],
      attachedResourceType: [ResourceType.None],
      attachedResourceId: [null]
    });
  }

  ngOnInit(): void {
    const user = this.authService.user$.getValue();
    this.currentUserId = user?.id || 0;

    // If clubId not provided via Input, read from route
    if (!this.clubId) {
      this.route.params.subscribe(params => {
        this.clubId = +params['id'];
        this.loadClubInfo();
        this.loadMessages();
      });
    } else {
      this.loadMessages();
    }

    this.loadTours();
    this.loadBlogPosts();
    
    // Watch resource type changes to handle validation
    this.messageForm.get('attachedResourceType')?.valueChanges.subscribe(type => {
      const resourceIdControl = this.messageForm.get('attachedResourceId');
      this.selectedAttachment = null;
      this.resourceSearchTerm = '';
      
      if (type === ResourceType.None) {
        resourceIdControl?.setValue(null);
        resourceIdControl?.clearValidators();
      } else {
        // Don't require validation since we're using chip selection
        resourceIdControl?.clearValidators();
      }
      resourceIdControl?.updateValueAndValidity();
      
      // Filter resources based on type
      this.filterResources();
    });
  }

  ngAfterViewChecked(): void {
    if (this.needsScroll) {
      this.scrollToBottom();
      this.needsScroll = false;
    }
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch(err) {
      // Silent error handling
    }
  }

  loadClubInfo(): void {
    if (!this.clubId) return;
    
    this.http.get<any>(`${environment.apiHost}clubs/${this.clubId}`).subscribe({
      next: (club) => {
        this.clubOwnerId = club.creatorId;
        this.isOwner = club.creatorId === this.currentUserId;
        // Check membership status - assume member if we can access this page
        this.isMember = true;
      },
      error: (err) => {}
    });
  }

  filterResources(): void {
    const type = this.messageForm.get('attachedResourceType')?.value;
    const searchTerm = this.resourceSearchTerm.toLowerCase();
    
    if (type === ResourceType.Tour) {
      // Always show all tours, filter only if search term exists
      if (!searchTerm) {
        this.filteredResources = this.tours;
      } else {
        this.filteredResources = this.tours.filter(tour => 
          tour.name?.toLowerCase().includes(searchTerm)
        );
      }
    } else if (type === ResourceType.BlogPost) {
      // Always show all blog posts, filter only if search term exists
      if (!searchTerm) {
        this.filteredResources = this.blogPosts;
      } else {
        this.filteredResources = this.blogPosts.filter(post => 
          post.title?.toLowerCase().includes(searchTerm)
        );
      }
    }
  }

  onResourceTypeChange(): void {
    // Reset attachment selection when changing type
    this.selectedAttachment = null;
    this.resourceSearchTerm = '';
    this.messageForm.patchValue({ attachedResourceId: null });
    // Initialize with all resources for the selected type
    this.filterResources();
  }

  selectResourceType(type: ResourceType): void {
    this.messageForm.patchValue({ attachedResourceType: type });
    if (type === ResourceType.None) {
      this.selectedAttachment = null;
      this.messageForm.patchValue({ attachedResourceId: null });
      this.showResourceSelector = false;
    } else {
      this.showResourceSelector = true;
      this.filterResources();
    }
  }

  selectAttachmentAndClose(resource: any): void {
    this.selectAttachment(resource);
    this.showResourceSelector = false;
  }

  closeResourceSelector(): void {
    this.showResourceSelector = false;
    this.selectedAttachment = null;
    this.resourceSearchTerm = '';
    this.messageForm.patchValue({ 
      attachedResourceId: null,
      attachedResourceType: ResourceType.None
    });
  }

  onEnterPress(event: KeyboardEvent): void {
    if (!event.shiftKey) {
      event.preventDefault();
      if (this.messageForm.valid) {
        this.submitMessage();
      }
    }
  }

  formatTime(date: Date): string {
    const messageDate = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - messageDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return messageDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  goBack(): void {
    this.router.navigate(['/clubs/details', this.clubId]);
  }

  selectAttachment(resource: any): void {
    const type = this.messageForm.get('attachedResourceType')?.value;
    this.selectedAttachment = { ...resource, type };
    this.messageForm.patchValue({ attachedResourceId: resource.id });
    this.resourceSearchTerm = '';
  }

  removeAttachment(): void {
    this.selectedAttachment = null;
    this.showResourceSelector = false;
    this.messageForm.patchValue({ 
      attachedResourceId: null,
      attachedResourceType: ResourceType.None // Reset to None to avoid validation errors
    });
  }

  loadTours(): void {
    this.http.get<any>(`${environment.apiHost}public/tours?page=1&pageSize=100`).subscribe({
      next: (response) => {
        this.tours = response.results || [];
      },
      error: (err) => {}
    });
  }

  loadBlogPosts(): void {
    this.http.get<any[]>(`${environment.apiHost}blog`).subscribe({
      next: (posts) => {
        this.blogPosts = posts || [];
      },
      error: (err) => {}
    });
  }

  loadMessages(): void {
    if (!this.clubId) return;
    
    this.isLoading = true;
    this.clubMessageService.getByClubId(this.clubId).subscribe({
      next: (messages) => {
        // Sort oldest to newest for chat display
        this.messages = messages.sort((a, b) => 
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        this.loadUsernames();
        this.loadResourceInfo();
        this.isLoading = false;
        this.needsScroll = true; // Trigger scroll to bottom
      },
      error: (err) => {
        this.snackBar.open('Failed to load messages', 'Close', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  loadResourceInfo(): void {
    this.messages.forEach(message => {
      if (message.attachedResourceType !== ResourceType.None && message.attachedResourceId) {
        const key = `${message.attachedResourceType}-${message.attachedResourceId}`;
        if (!this.resourceInfoCache.has(key)) {
          if (message.attachedResourceType === ResourceType.Tour) {
            this.http.get<any>(`${environment.apiHost}public/tours/${message.attachedResourceId}`).subscribe({
              next: (tour) => {
                this.resourceInfoCache.set(key, { name: tour.name, type: 'Tour' });
              },
              error: () => {
                this.resourceInfoCache.set(key, { name: `Tour #${message.attachedResourceId}`, type: 'Tour' });
              }
            });
          } else if (message.attachedResourceType === ResourceType.BlogPost) {
            this.http.get<any>(`${environment.apiHost}blog/${message.attachedResourceId}`).subscribe({
              next: (post) => {
                this.resourceInfoCache.set(key, { name: post.title, type: 'Blog Post' });
              },
              error: () => {
                this.resourceInfoCache.set(key, { name: `Blog Post #${message.attachedResourceId}`, type: 'Blog Post' });
              }
            });
          }
        }
      }
    });
  }

  getResourceInfo(message: ClubMessageModel): any {
    if (message.attachedResourceType === ResourceType.None || !message.attachedResourceId) {
      return null;
    }
    const key = `${message.attachedResourceType}-${message.attachedResourceId}`;
    return this.resourceInfoCache.get(key) || { name: 'Loading...', type: message.getResourceTypeName() };
  }

  loadUsernames(): void {
    const authorIds = [...new Set(this.messages.map(m => m.authorId))];
    authorIds.forEach(authorId => {
      if (!this.usernames.has(authorId)) {
        this.profileService.getProfile(authorId).subscribe({
          next: (profile) => {
            if (profile && profile.name && profile.surname) {
              const username = `${profile.name} ${profile.surname}`.trim();
              this.usernames.set(authorId, username);
            } else if (profile && profile.name) {
              this.usernames.set(authorId, profile.name);
            } else {
              this.usernames.set(authorId, `User #${authorId}`);
            }
            this.cdr.detectChanges();
          },
          error: (err) => {
            this.usernames.set(authorId, `User #${authorId}`);
            this.cdr.detectChanges();
          }
        });
      }
    });
  }

  getUsernameForMessage(message: ClubMessageModel): string {
    return this.usernames.get(message.authorId) || 'Loading...';
  }

  submitMessage(): void {
    if (!this.messageForm.valid || !this.isMember) return;

    const formValue = this.messageForm.value;
    
    if (this.editingMessage) {
      this.updateMessage(formValue);
    } else {
      this.createMessage(formValue);
    }
  }

  createMessage(formValue: any): void {
    const dto: CreateClubMessageDto = {
      content: formValue.content,
      attachedResourceType: formValue.attachedResourceType,
      attachedResourceId: formValue.attachedResourceId || undefined
    };

    this.clubMessageService.create(this.clubId!, dto).subscribe({
      next: (message) => {
        this.messages.push(message); // Add to end since sorted oldest to newest
        this.messageForm.reset({ attachedResourceType: ResourceType.None });
        this.showMessageForm = false;
        this.selectedAttachment = null;
        this.resourceSearchTerm = '';
        this.showResourceSelector = false;
        
        // Load username for the new message author
        if (!this.usernames.has(message.authorId)) {
          this.profileService.getProfile(message.authorId).subscribe({
            next: (profile) => {
              const username = `${profile.name} ${profile.surname}`.trim() || `User #${message.authorId}`;
              this.usernames.set(message.authorId, username);
            },
            error: (err) => {
              this.usernames.set(message.authorId, `User #${message.authorId}`);
            }
          });
        }
        
        this.loadResourceInfo();
        this.needsScroll = true; // Scroll to new message
        this.snackBar.open('Message posted successfully', 'Close', { duration: 3000 });
      },
      error: (err) => {
        this.snackBar.open('Failed to post message', 'Close', { duration: 3000 });
      }
    });
  }

  updateMessage(formValue: any): void {
    if (!this.editingMessage) return;

    const dto: UpdateClubMessageDto = {
      content: formValue.content,
      attachedResourceType: formValue.attachedResourceType,
      attachedResourceId: formValue.attachedResourceId || undefined
    };

    this.clubMessageService.update(this.clubId!, this.editingMessage.id, dto).subscribe({
      next: (updatedMessage) => {
        const index = this.messages.findIndex(m => m.id === updatedMessage.id);
        if (index !== -1) {
          this.messages[index] = updatedMessage;
        }
        this.cancelEdit();
        this.snackBar.open('Message updated successfully', 'Close', { duration: 3000 });
      },
      error: (err) => {
        this.snackBar.open('Failed to update message', 'Close', { duration: 3000 });
      }
    });
  }

  editMessage(message: ClubMessageModel): void {
    this.editingMessage = message;
    this.showMessageForm = true;
    
    // Pre-load and select the resource if it exists
    if (message.attachedResourceType === ResourceType.Tour && message.attachedResourceId) {
      const tour = this.tours.find(t => t.id === message.attachedResourceId);
      if (tour) {
        this.selectedAttachment = { ...tour, type: ResourceType.Tour };
      } else {
        // Load from cache or API
        const key = `${message.attachedResourceType}-${message.attachedResourceId}`;
        const cachedInfo = this.resourceInfoCache.get(key);
        if (cachedInfo) {
          this.selectedAttachment = { id: message.attachedResourceId, name: cachedInfo.name, type: ResourceType.Tour };
        }
      }
    } else if (message.attachedResourceType === ResourceType.BlogPost && message.attachedResourceId) {
      const post = this.blogPosts.find(p => p.id === message.attachedResourceId);
      if (post) {
        this.selectedAttachment = { ...post, type: ResourceType.BlogPost };
      } else {
        // Load from cache or API
        const key = `${message.attachedResourceType}-${message.attachedResourceId}`;
        const cachedInfo = this.resourceInfoCache.get(key);
        if (cachedInfo) {
          this.selectedAttachment = { id: message.attachedResourceId, title: cachedInfo.name, type: ResourceType.BlogPost };
        }
      }
    }
    
    this.messageForm.patchValue({
      content: message.content,
      attachedResourceType: message.attachedResourceType,
      attachedResourceId: message.attachedResourceId
    });
  }

  cancelEdit(): void {
    this.editingMessage = null;
    this.messageForm.reset({ attachedResourceType: ResourceType.None });
    this.showMessageForm = false;
    this.selectedAttachment = null;
    this.resourceSearchTerm = '';
  }

  getResourceLink(message: ClubMessageModel): string {
    if (message.attachedResourceType === ResourceType.Tour && message.attachedResourceId) {
      return `/public/tours/${message.attachedResourceId}`;
    } else if (message.attachedResourceType === ResourceType.BlogPost && message.attachedResourceId) {
      return `/blog/details/${message.attachedResourceId}`;
    }
    return '#';
  }

  deleteMessage(message: ClubMessageModel): void {
    if (!confirm('Are you sure you want to delete this message?')) return;

    // Owner always uses deleteAsOwner
    const deleteObservable = this.clubMessageService.deleteAsOwner(this.clubId!, message.id);

    deleteObservable.subscribe({
      next: () => {
        this.messages = this.messages.filter(m => m.id !== message.id);
        this.snackBar.open('Message deleted successfully', 'Close', { duration: 3000 });
      },
      error: (err) => {
        this.snackBar.open('Failed to delete message', 'Close', { duration: 3000 });
      }
    });
  }

  canEditMessage(message: ClubMessageModel): boolean {
    return message.authorId === this.currentUserId;
  }

  canDeleteMessage(message: ClubMessageModel): boolean {
    // Only club owner can delete messages
    return this.currentUserId === this.clubOwnerId;
  }

  getCharacterCount(): number {
    return this.messageForm.get('content')?.value?.length || 0;
  }

  formatDate(date: Date): string {
    const now = new Date();
    const messageDate = new Date(date);
    const diffMs = now.getTime() - messageDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return messageDate.toLocaleDateString();
  }
}
