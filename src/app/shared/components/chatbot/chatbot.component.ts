import { Component, signal, computed, ElementRef, ViewChild, AfterViewChecked, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, MessageCircle, X, Send, Bot, User, Loader } from 'lucide-angular';
import { AppConfigService } from '../../../core/services/app-config.service';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}



const SUGGESTIONS = [
  'What is Zimutail?',
  'How does body measurement work?',
  'How do I get started?',
  'Pricing & plans',
];

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './chatbot.component.html'
})
export class ChatbotComponent implements AfterViewChecked, OnDestroy {
  config = inject(AppConfigService);
  @ViewChild('messagesContainer') messagesContainer!: ElementRef<HTMLDivElement>;
  @ViewChild('inputRef') inputRef!: ElementRef<HTMLTextAreaElement>;

  // Icons
  readonly MessageCircle = MessageCircle;
  readonly X = X;
  readonly Send = Send;
  readonly Bot = Bot;
  readonly User = User;
  readonly Loader = Loader;

  // State
  isOpen = signal(false);
  isLoading = signal(false);
  inputText = signal('');
  messages = signal<Message[]>([]);
  showBadge = signal(true);
  showSuggestions = signal(true);
  suggestions = SUGGESTIONS;

  private shouldScrollToBottom = false;

  toggleChat() {
    this.isOpen.update((v) => !v);
    this.showBadge.set(false);
    this.updateBodyScroll();
    if (this.isOpen()) {
      setTimeout(() => this.inputRef?.nativeElement.focus(), 100);
    }
  }

  closeChat() {
    this.isOpen.set(false);
    this.updateBodyScroll();
  }

  private updateBodyScroll() {
    if (typeof document !== 'undefined') {
      if (this.isOpen()) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    }
  }

  onInputChange(event: Event) {
    const target = event.target as HTMLTextAreaElement;
    this.inputText.set(target.value);
    // Auto-resize textarea
    target.style.height = 'auto';
    target.style.height = Math.min(target.scrollHeight, 100) + 'px';
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  useSuggestion(text: string) {
    this.inputText.set(text);
    this.showSuggestions.set(false);
    this.send();
  }

  async send() {
    const text = this.inputText().trim();
    if (!text || this.isLoading()) return;

    this.inputText.set('');
    this.showSuggestions.set(false);
    if (this.inputRef) {
      this.inputRef.nativeElement.style.height = 'auto';
    }

    // Add user message
    this.messages.update((msgs) => [...msgs, { role: 'user', content: text }]);
    this.isLoading.set(true);
    this.shouldScrollToBottom = true;

    try {
      const response = await fetch(`${this.config.apiBaseUrl}/chatbot/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Optional: Add authorization if you want only logged-in users to use chat
          // 'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          messages: this.messages().map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        console.error('Anthropic API Error:', data);
        throw new Error(data.error?.message || 'API request failed');
      }

      const reply =
        data.content?.[0]?.text ?? "Sorry, I couldn't get a response. Please try again.";

      this.messages.update((msgs) => [...msgs, { role: 'assistant', content: reply }]);
    } catch (error) {
      console.error('Chatbot fetch error:', error);
      this.messages.update((msgs) => [
        ...msgs,
        { role: 'assistant', content: 'Something went wrong. Please try again in a moment.' },
      ]);
    } finally {
      this.isLoading.set(false);
      this.shouldScrollToBottom = true;
      setTimeout(() => this.inputRef?.nativeElement.focus(), 50);
    }
  }

  ngAfterViewChecked() {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  private scrollToBottom() {
    const el = this.messagesContainer?.nativeElement;
    if (el) el.scrollTop = el.scrollHeight;
  }

  trackByIndex(index: number) {
    return index;
  }

  ngOnDestroy() {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }
}
