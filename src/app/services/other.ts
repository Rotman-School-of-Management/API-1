// src/app/services/other.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class OtherService {
  private apiUrl = 'http://localhost:5293/api/events';

  constructor(private http: HttpClient) { }

  getOtherList(): Observable<any[]> {
    return this.http.get(this.apiUrl, { responseType: 'text' }).pipe(
      map(xml => this.parseList(xml))
    );
  }

  updateEvent(dbId: number | string, payload: {
    id: number;
    when: string | null;
    title: string;
    subtitle: string;
    content: string;
    contact: string;
    cat: string;
  }): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${dbId}`, payload);
  }

  deleteEvent(dbId: number | string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${dbId}`);
  }

  private parseList(xmlText: string): any[] {
    const xmlDoc = new DOMParser().parseFromString(xmlText, 'text/xml');
    if (xmlDoc.getElementsByTagName('parsererror').length) {
      console.error('XML parse error', xmlDoc.getElementsByTagName('parsererror')[0].textContent);
      return [];
    }

    const field = (el: Element, name: string): string => {
      const child = Array.from(el.children)
        .find(c => c.localName.toLowerCase() === name.toLowerCase());
      return child?.textContent?.trim() ?? '';
    };

    // turn [text](https://url) into a real link
    const markdownLinks = (s: string): string =>
      s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener">$1</a>');

    // strip tags for searching and length checks
    const plain = (html: string): string =>
      (new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '')
        .replace(/\s+/g, ' ').trim();

    return Array.from(xmlDoc.documentElement.children).map((el, i) => {
      const when = field(el, 'when');
      const parsed = when ? new Date(when) : null;
      const contentRaw = field(el, 'content');
      const contactRaw = field(el, 'contact');
      const content = markdownLinks(contentRaw);
      const contact = contactRaw;

      return {
        key: i,
        dbId: field(el, 'id') || null,
        when,
        date: parsed && !isNaN(parsed.getTime()) ? parsed : null,
        title: field(el, 'title'),
        subtitle: field(el, 'subtitle'),
        content,                       // HTML, for display
        contentRaw,                    // as stored in the DB, for editing
        contentText: plain(content),   // plain text, for search and length
        contact,                       // HTML, for display
        contactRaw,                    // as stored in the DB, for editing
        contactText: plain(contact),
        category: field(el, 'cat'),
        searchText: [
          field(el, 'title'),
          field(el, 'subtitle'),
          plain(content),
          plain(contact),
          field(el, 'cat')
        ].join(' ').toLowerCase()
      };
    });
  }
}