import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { ProfileMessageService } from '../../services/profile-message.service';
import { ProfileService } from '../../user-profile/profile.service';
import { PremiumService } from '../../services/premium.service';
import { ProfileMessage, CreateMessageDto, UpdateMessageDto } from '../../models/profile-message.model';
import { ProfileDto } from '../../user-profile/profile.dto';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { environment } from 'src/env/environment';

export enum ResourceType {
  None = 0,
  Tour = 1,
  BlogPost = 2
}

@Component({
  selector: 'app-messages-view',
  templateUrl: './messages-view.component.html',
  styleUrls: ['./messages-view.component.css']
})
export class MessagesViewComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer?: ElementRef;

  messages: ProfileMessage[] = [];
  filteredMessages: ProfileMessage[] = [];
  otherUserId!: number;
  otherUserProfile?: ProfileDto;
  otherUserIsPremium: boolean = false;
  currentUserId!: number;
  messageForm: FormGroup;
  isLoading = true;
  errorMessage: string = '';
  editingMessage: ProfileMessage | null = null;
  
  // Resource selection
  tours: any[] = [];
  blogPosts: any[] = [];
  filteredResources: any[] = [];
  resourceSearchTerm: string = '';
  selectedAttachment: any = null;
  showResourceSelector: boolean = false;
  
  // Cache for resource info
  resourceInfoCache: Map<string, any> = new Map();
  private needsScroll: boolean = false;

  ResourceType = ResourceType;

  constructor(
    private route: ActivatedRoute,
    private messageService: ProfileMessageService,
    private profileService: ProfileService,
    private authService: AuthService,
    private premiumService: PremiumService,
    private fb: FormBuilder,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private location: Location
  ) {
    this.messageForm = this.fb.group({
      content: ['', [Validators.required, Validators.maxLength(280)]],
      attachedResourceType: [ResourceType.None],
      attachedResourceId: [null]
    });
  }

  ngOnInit(): void {
    this.currentUserId = this.authService.user$.value.id;
    
    this.route.params.subscribe(params => {
      this.otherUserId = +params['userId'];
      this.loadOtherUserProfile();
      this.loadMessages();
    });

    this.loadTours();
    this.loadBlogPosts();
    
    // Watch resource type changes
    this.messageForm.get('attachedResourceType')?.valueChanges.subscribe(type => {
      const resourceIdControl = this.messageForm.get('attachedResourceId');
      this.selectedAttachment = null;
      this.resourceSearchTerm = '';
      
      if (type === ResourceType.None) {
        resourceIdControl?.setValue(null);
        resourceIdControl?.clearValidators();
      } else {
        resourceIdControl?.clearValidators();
      }
      resourceIdControl?.updateValueAndValidity();
      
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
    } catch(err) { }
  }

  loadOtherUserProfile(): void {
    this.profileService.getPublicProfile(this.otherUserId).subscribe({
      next: (profile) => {
        this.otherUserProfile = profile;
        this.loadOtherUserPremiumStatus();
      },
      error: (err) => {
        console.error('Error loading other user profile:', err);
      }
    });
  }

  loadOtherUserPremiumStatus(): void {
    this.premiumService.batchGetStatus([this.otherUserId]).subscribe({
      next: (statusMap) => {
        this.otherUserIsPremium = statusMap.get(this.otherUserId) || false;
      },
      error: (err) => {
        console.error('Error loading premium status:', err);
      }
    });
  }

  loadMessages(): void {
    this.isLoading = true;
    this.messageService.getMyMessages(this.otherUserId).subscribe({
      next: (messages) => {
        this.messages = messages;
        this.filterMessagesForUser();
        this.loadResourceInfo();
        this.isLoading = false;
        this.needsScroll = true;
      },
      error: (err) => {
        console.error('Error loading messages:', err);
        this.errorMessage = 'Failed to load messages.';
        this.isLoading = false;
      }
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

  getResourceInfo(message: ProfileMessage): any {
    if (message.attachedResourceType === ResourceType.None || !message.attachedResourceId) {
      return null;
    }
    const key = `${message.attachedResourceType}-${message.attachedResourceId}`;
    return this.resourceInfoCache.get(key) || { name: 'Loading...', type: this.getResourceTypeName(message.attachedResourceType) };
  }

  getResourceTypeName(type: number): string {
    switch(type) {
      case ResourceType.Tour: return 'Tour';
      case ResourceType.BlogPost: return 'Blog Post';
      default: return 'Unknown';
    }
  }

  getResourceLink(message: ProfileMessage): string {
    if (message.attachedResourceType === ResourceType.Tour && message.attachedResourceId) {
      return `/public/tours/${message.attachedResourceId}`;
    } else if (message.attachedResourceType === ResourceType.BlogPost && message.attachedResourceId) {
      return `/blog/details/${message.attachedResourceId}`;
    }
    return '#';
  }

  filterMessagesForUser(): void {
    this.filteredMessages = this.messages.filter(msg => 
      (msg.authorId === this.currentUserId && msg.receiverId === this.otherUserId) ||
      (msg.authorId === this.otherUserId && msg.receiverId === this.currentUserId)
    ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  sendMessage(): void {
    if (!this.messageForm.valid) {
      return;
    }

    const formValue = this.messageForm.value;
    
    if (this.editingMessage) {
      this.updateMessage(formValue);
    } else {
      this.createMessage(formValue);
    }
  }

  createMessage(formValue: any): void {
    const dto: CreateMessageDto = {
      content: formValue.content,
      attachedResourceType: formValue.attachedResourceType,
      attachedResourceId: formValue.attachedResourceId || undefined
    };

    this.messageService.create(this.otherUserId, dto).subscribe({
      next: (message) => {
        this.messages.push(message);
        this.filterMessagesForUser();
        this.messageForm.reset({ attachedResourceType: ResourceType.None });
        this.selectedAttachment = null;
        this.resourceSearchTerm = '';
        this.showResourceSelector = false;
        this.loadResourceInfo();
        this.needsScroll = true;
      },
      error: (err) => {
        console.error('Error sending message:', err);
        this.errorMessage = 'Failed to send message.';
      }
    });
  }

  updateMessage(formValue: any): void {
    if (!this.editingMessage) return;

    const dto: UpdateMessageDto = {
      content: formValue.content,
      attachedResourceType: formValue.attachedResourceType,
      attachedResourceId: formValue.attachedResourceId || undefined
    };

    this.messageService.update(this.editingMessage.id, dto).subscribe({
      next: (updatedMessage) => {
        const index = this.messages.findIndex(m => m.id === updatedMessage.id);
        if (index !== -1) {
          this.messages[index] = updatedMessage;
          this.filterMessagesForUser();
        }
        this.loadResourceInfo();
        this.cancelEdit();
      },
      error: (err) => {
        console.error('Error updating message:', err);
        this.errorMessage = 'Failed to update message.';
      }
    });
  }

  startEdit(message: ProfileMessage): void {
    if (message.authorId === this.currentUserId) {
      this.editingMessage = message;
      
      // Pre-load and select the resource if it exists
      if (message.attachedResourceType === ResourceType.Tour && message.attachedResourceId) {
        const tour = this.tours.find(t => t.id === message.attachedResourceId);
        if (tour) {
          this.selectedAttachment = { ...tour, type: ResourceType.Tour };
        } else {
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
  }

  cancelEdit(): void {
    this.editingMessage = null;
    this.messageForm.reset({ attachedResourceType: ResourceType.None });
    this.selectedAttachment = null;
    this.resourceSearchTerm = '';
    this.showResourceSelector = false;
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

  filterResources(): void {
    const type = this.messageForm.get('attachedResourceType')?.value;
    const searchTerm = this.resourceSearchTerm.toLowerCase();
    
    if (type === ResourceType.Tour) {
      if (!searchTerm) {
        this.filteredResources = this.tours;
      } else {
        this.filteredResources = this.tours.filter(tour => 
          tour.name?.toLowerCase().includes(searchTerm)
        );
      }
    } else if (type === ResourceType.BlogPost) {
      if (!searchTerm) {
        this.filteredResources = this.blogPosts;
      } else {
        this.filteredResources = this.blogPosts.filter(post => 
          post.title?.toLowerCase().includes(searchTerm)
        );
      }
    }
  }

  selectAttachmentAndClose(resource: any): void {
    this.selectAttachment(resource);
    this.showResourceSelector = false;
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
      attachedResourceType: ResourceType.None
    });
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

  getCharacterCount(): number {
    return this.messageForm.get('content')?.value?.length || 0;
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

  deleteMessage(messageId: number): void {
    if (confirm('Are you sure you want to delete this message?')) {
      this.messageService.delete(messageId).subscribe({
        next: () => {
          this.messages = this.messages.filter(m => m.id !== messageId);
          this.filterMessagesForUser();
        },
        error: (err) => {
          console.error('Error deleting message:', err);
          this.errorMessage = 'Failed to delete message.';
        }
      });
    }
  }

  isMyMessage(message: ProfileMessage): boolean {
    return message.authorId === this.currentUserId;
  }

  goBack(): void {
    this.location.back();
  }
}
