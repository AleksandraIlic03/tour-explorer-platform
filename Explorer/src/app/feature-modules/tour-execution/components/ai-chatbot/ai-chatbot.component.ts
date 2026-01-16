import { Component, Input, OnInit, ViewChild, ElementRef, AfterViewChecked, Output, EventEmitter } from '@angular/core';
import { AiChatbotService, ChatMessage } from '../../services/ai-chatbot.service';
import { KeypointInfo } from '../../models/keypoint-info.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';

@Component({
  selector: 'app-ai-chatbot',
  templateUrl: './ai-chatbot.component.html',
  styleUrls: ['./ai-chatbot.component.css']
})
export class AiChatbotComponent implements OnInit, AfterViewChecked {
  @Input() tourId?: number;
  @Input() currentKeypoint?: KeypointInfo;
  @Output() chatToggled = new EventEmitter<boolean>();
  @ViewChild('messagesContainer') private messagesContainer?: ElementRef;

  isOpen = false;
  messages: ChatMessage[] = [];
  userInput = '';
  isLoading = false;
  username = 'User';
  private shouldScroll = false;

  constructor(
    private aiService: AiChatbotService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      if (user) {
        this.username = user.username;
      }
    });

    this.messages.push({
      role: 'assistant',
      content: 'Hello! I\'m your tour guide assistant. Feel free to ask me anything about the tour, keypoints, or the locations you\'re visiting!',
      timestamp: new Date()
    });
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  toggleChat(): void {
    this.isOpen = !this.isOpen;
    this.chatToggled.emit(this.isOpen);
    if (this.isOpen) {
      this.shouldScroll = true;
    }
  }

  sendMessage(): void {
    if (!this.userInput.trim() || this.isLoading) {
      return;
    }

    const userMessage: ChatMessage = {
      role: 'user',
      content: this.userInput,
      timestamp: new Date()
    };

    this.messages.push(userMessage);
    this.shouldScroll = true;

    const messageToSend = this.buildContextualMessage(this.userInput);
    this.userInput = '';
    this.isLoading = true;

    this.aiService.sendMessage(messageToSend).subscribe({
      next: (response) => {
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: response.text,
          timestamp: new Date()
        };
        this.messages.push(assistantMessage);
        this.shouldScroll = true;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error getting AI response:', error);
        let errorText = 'Sorry, I encountered an error. Please try again.';

        if (error.error?.text) {
          errorText = error.error.text;
        } else if (error.message) {
          errorText = `Error: ${error.message}`;
        }

        const errorMessage: ChatMessage = {
          role: 'assistant',
          content: errorText,
          timestamp: new Date()
        };
        this.messages.push(errorMessage);
        this.shouldScroll = true;
        this.isLoading = false;
      }
    });
  }

  private buildContextualMessage(userMessage: string): string {
    let context = '';

    if (this.currentKeypoint) {
      context = `Current keypoint information:
- Name: ${this.currentKeypoint.name}
- Description: ${this.currentKeypoint.description}
${this.currentKeypoint.secret && this.currentKeypoint.unlocked ? `- Secret: ${this.currentKeypoint.secret}` : ''}

User question: ${userMessage}

Please answer based on the keypoint information provided.`;
    } else {
      context = userMessage;
    }

    return context;
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop =
          this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.error('Scroll error:', err);
    }
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}
