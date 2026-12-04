import { Component, Input } from '@angular/core';

/**
 * Content of an avatar circle: the photo when `src` is set (and loads), otherwise the initials.
 * Put it inside the existing circle element (e.g. <span class="ob-avatar ...">) so sizes/colors stay as they are.
 */
@Component({
  selector: 'app-avatar',
  standalone: true,
  template: `
    @if (src && failedSrc !== src) {
      <img class="avatar-img" [src]="src" alt="" (error)="failedSrc = src" />
    } @else {
      {{ initials }}
    }
  `,
  styles: [
    `
      :host {
        display: contents;
      }
      .avatar-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 50%;
        display: block;
      }
    `
  ]
})
export class AvatarComponent {
  @Input() src: string | null | undefined = null;
  @Input() initials = '';
  failedSrc: string | null | undefined = null;
}
