import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatRequest {
  prompt: string;
}

export interface ChatResponse {
  text: string;
}
``
@Injectable({
  providedIn: 'root'
})
export class AiChatbotService {
  private apiUrl = environment.apiHost + 'ai/chat';

  constructor(private http: HttpClient) { }

  sendMessage(message: string): Observable<ChatResponse> {
    const request: ChatRequest = {
      prompt: message
    };
    return this.http.post<ChatResponse>(this.apiUrl, request);
  }
}
