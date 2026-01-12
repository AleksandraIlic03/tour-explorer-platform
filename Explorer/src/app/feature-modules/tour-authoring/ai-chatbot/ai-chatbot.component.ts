import { Component, Input, OnInit, ViewChild, ElementRef, AfterViewChecked, Output, EventEmitter } from '@angular/core';
import { AiChatbotService, ChatMessage } from '../../tour-execution/services/ai-chatbot.service';
import { Tour } from '../models/tour.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { KeyPoint } from '../models/key-point.model';
import { User } from 'src/app/infrastructure/auth/model/user.model';

@Component({
  selector: 'app-ai-chatbot',
  templateUrl: './ai-chatbot.component.html',
  styleUrls: ['./ai-chatbot.component.css']
})
export class AiChatbotComponent implements OnInit, AfterViewChecked {
  @Input() tourId?: number;
  @Input() currentTour?: Tour;
  @Input() tourNames: string[] = [];
  @Input() keyPoints: KeyPoint[] = [];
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
      content: 'Hello! I\'m your tour guide assistant. Feel free to ask me for recommendations for some of the most popular places for tours to take place!',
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

     const tourList = this.tourNames?.length
       ? this.tourNames.join(', ')
       : 'No tours yet';

     let keyPointsContext = 'No key points yet.';

     if (this.keyPoints && this.keyPoints.length > 0) {
       keyPointsContext = this.keyPoints
         .map((kp, index) =>
           `${index + 1}. ${kp.name} – ${kp.description ?? 'No description'}`
         )
         .join('\n');
     }

     context = `
   You are an AI assistant helping a TOUR AUTHOR improve their tours.

   Tours created by the author:
   ${tourList}

   CURRENT TOUR KEY POINTS (do NOT suggest these again):
   ${keyPointsContext}

   Your task:
   - Suggest improvements WITHOUT duplicating existing key points
   - Suggest missing but relevant key points only if they are NOT listed
   - Suggest better ordering, descriptions, storytelling, or pacing
   - Explain WHY a suggestion is useful

   User question:
   ${userMessage}

   Answer concisely and clearly.
   `;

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
  formatMessage(content: string): string {
    if (!content) return '';
  
    let formatted = content;

    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');

    formatted = formatted.split(/\n+/).map(line => `<p>${line}</p>`) .join('');

    return formatted;
  }

}
