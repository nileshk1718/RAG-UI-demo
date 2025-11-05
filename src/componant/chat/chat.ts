import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AfterViewChecked, Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat',
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
})
export class Chat implements AfterViewChecked {
  @ViewChild('chatWindow') chatWindow!: ElementRef<HTMLDivElement>;

  userInput = '';
  loading = false;
  messages: { sender: 'user' | 'bot'; text: string }[] = [];

  constructor(private http: HttpClient) {}

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  sendMessage() {
    const query = this.userInput.trim();
    if (!query) return;

    this.messages.push({ sender: 'user', text: query });
    this.userInput = '';
    this.loading = true;

    this.http.post<any>('http://localhost:9000/query', { query }).subscribe({
      next: (res) => {
        const reply = res.answer?.answer || 'No response received.';
        this.messages.push({ sender: 'bot', text: reply });
        this.loading = false;
      },
      error: (err) => {
        console.error('API Error:', err);
        this.messages.push({ sender: 'bot', text: '⚠️ Error: Unable to connect to backend.' });
        this.loading = false;
      }
    });
  }

  private scrollToBottom() {
    if (this.chatWindow) {
      const el = this.chatWindow.nativeElement;
      el.scrollTop = el.scrollHeight;
    }
  }
}
