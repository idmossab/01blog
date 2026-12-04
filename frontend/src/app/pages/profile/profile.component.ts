import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Blog, FollowCounts, Media, ReportReason, UserResponse } from '../../core/models';
import { BlogCardComponent } from '../../components/blog-card/blog-card.component';
import { AvatarComponent } from '../../components/avatar/avatar.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, BlogCardComponent, AvatarComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit, OnDestroy {
  readonly maxBlogContentLength = 1000;
  readonly reportReasons: Array<{ value: ReportReason; label: string }> = [
    { value: 'HARASSMENT_BULLYING', label: 'Harassment / Bullying' },
    { value: 'SPAM_SCAM', label: 'Spam / Scam' },
    { value: 'HATE_SPEECH', label: 'Hate speech' },
    { value: 'VIOLENCE_THREATS', label: 'Violence / Threats' },
    { value: 'SEXUAL_CONTENT', label: 'Sexual content' },
    { value: 'COPYRIGHT_IP', label: 'Copyright / IP' },
    { value: 'OTHER', label: 'Other' }
  ];
  user: UserResponse | null = null;
  blogs: Blog[] = [];
  followedUsers: UserResponse[] = [];
  followerUsers: UserResponse[] = [];
  thumbnailByBlog: Record<number, Media | null> = {};
  blogCount = 0;
  followCounts: FollowCounts = { following: 0, followers: 0 };
  loading = true;
  error = '';
  followingModalOpen = false;
  followingLoading = false;
  followingError = '';
  unfollowLoadingIds = new Set<number>();
  followersModalOpen = false;
  followersLoading = false;
  followersError = '';
  removeFollowerLoadingIds = new Set<number>();
  pendingDeleteBlog: Blog | null = null;
  deleteLoading = false;
  editingBlogId: number | null = null;
  editBlog: Blog = { title: '', content: '', status: 'ACTIVE', media: '' };
  editExistingMedia: Media[] = [];
  deletingExistingMediaId: number | null = null;
  editMediaPreviews: Array<{ file: File; url: string; kind: 'image' | 'video' }> = [];
  editTotalMediaSize = 0;
  updateLoading = false;
  editConfirmOpen = false;
  isOwnProfile = true;
  avatarUploading = false;
  avatarError = '';
  reportModalOpen = false;
  selectedReportReason: ReportReason | '' = '';
  reportDetails = '';
  reportUserError = '';
  reportUserSuccess = '';
  reportSubmitting = false;
  private routeSub?: Subscription;

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    if (!this.auth.getToken()) {
      this.router.navigateByUrl('/login');
      return;
    }
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const rawUserId = params.get('userId');
      const routeUserId = rawUserId ? Number(rawUserId) : null;
      this.loadProfile(routeUserId);
    });
  }

  private loadProfile(routeUserId: number | null): void {
    this.loading = true;
    this.error = '';
    this.cancelEditBlog();
    this.pendingDeleteBlog = null;
    this.followingModalOpen = false;
    this.followersModalOpen = false;
    this.closeUserReportModal();
    this.reportUserSuccess = '';

    this.api.getMe().subscribe({
      next: (me) => {
        this.auth.setCurrentUser(me);
        const validRouteUserId = routeUserId !== null && Number.isFinite(routeUserId) ? routeUserId : null;
        if (validRouteUserId !== null && validRouteUserId !== me.userId) {
          this.isOwnProfile = false;
          this.loadOtherUserProfile(validRouteUserId);
          return;
        }

        this.isOwnProfile = true;
        this.user = me;
        this.loadCounts();
        this.loadMyBlogs();
      },
      error: (err: any) => {
        this.error = err?.error?.message || err?.error || 'Failed to load profile';
        this.loading = false;
      }
    });
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // allow picking the same file again
    if (!file) return;
    this.avatarError = '';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.avatarError = 'Please choose a JPG, PNG or WEBP image.';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      this.avatarError = 'Image must be 2 MB or smaller.';
      return;
    }
    this.avatarUploading = true;
    this.api.uploadMyAvatar(file).subscribe({
      next: (updated) => {
        this.user = updated;
        this.auth.setCurrentUser(updated);
        this.avatarUploading = false;
      },
      error: (err: any) => {
        this.avatarError = err?.error?.message || 'Failed to upload photo';
        this.avatarUploading = false;
      }
    });
  }

  private loadOtherUserProfile(userId: number): void {
    this.followCounts = { following: 0, followers: 0 };
    this.api.getUserById(userId).subscribe({
      next: (user) => {
        this.user = user;
        this.loadBlogsByUser(user.userId);
      },
      error: (err: any) => {
        this.error = err?.error?.message || err?.error || 'Failed to load profile';
        this.loading = false;
      }
    });
  }

  private loadCounts(): void {
    this.api.getMyFollowCounts().subscribe({
      next: (counts) => (this.followCounts = counts),
      error: () => {}
    });

    this.api.getMyBlogCount().subscribe({
      next: (data) => (this.blogCount = data.count || 0),
      error: () => {}
    });
  }

  private loadMyBlogs(): void {
    this.api.getMyBlogs().subscribe({
      next: (blogs) => {
        this.blogs = this.sortBlogsByIdDesc(blogs || []);
        if (!this.blogCount) {
          this.blogCount = this.blogs.length;
        }
        this.preloadThumbnails();
        this.loading = false;
      },
      error: (err: any) => {
        this.error = err?.error?.message || err?.error || 'Failed to load blogs';
        this.loading = false;
      }
    });
  }

  private loadBlogsByUser(userId: number): void {
    this.api.getBlogsByUser(userId).subscribe({
      next: (blogs) => {
        this.blogs = this.sortBlogsByIdDesc(blogs || []);
        this.blogCount = this.blogs.length;
        this.preloadThumbnails();
        this.loading = false;
      },
      error: (err: any) => {
        this.error = err?.error?.message || err?.error || 'Failed to load blogs';
        this.loading = false;
      }
    });
  }

  private preloadThumbnails(): void {
    this.blogs.forEach((blog) => {
      if (!blog.idBlog) return;
      const blogId = blog.idBlog;
      if (!this.thumbnailByBlog[blogId]) {
        this.api.getFirstMediaByBlog(blogId).subscribe({
          next: (media) => (this.thumbnailByBlog[blogId] = media ? this.normalizeMedia(media) : null),
          error: () => (this.thumbnailByBlog[blogId] = null)
        });
      }
    });
  }

  openDetails(blogId: number | undefined): void {
    if (!blogId) return;
    this.router.navigateByUrl(`/blogs/${blogId}`);
  }

  openFollowingModal(): void {
    this.followingModalOpen = true;
    this.followingLoading = true;
    this.followingError = '';
    this.followedUsers = [];

    this.api.getFollowingIds().subscribe({
      next: (ids) => {
        const followingIds = new Set(ids || []);
        if (!followingIds.size) {
          this.followingLoading = false;
          return;
        }
        this.api.getUsers().subscribe({
          next: (users) => {
            this.followedUsers = (users || []).filter((user) => followingIds.has(user.userId));
            this.followingLoading = false;
          },
          error: (err: any) => {
            this.followingError = err?.error?.message || err?.error || 'Failed to load following users';
            this.followingLoading = false;
          }
        });
      },
      error: (err: any) => {
        this.followingError = err?.error?.message || err?.error || 'Failed to load following users';
        this.followingLoading = false;
      }
    });
  }

  closeFollowingModal(): void {
    this.followingModalOpen = false;
    this.unfollowLoadingIds.clear();
  }

  openFollowersModal(): void {
    this.followersModalOpen = true;
    this.followersLoading = true;
    this.followersError = '';
    this.followerUsers = [];

    this.api.getFollowerIds().subscribe({
      next: (ids) => {
        const followerIds = new Set(ids || []);
        if (!followerIds.size) {
          this.followersLoading = false;
          return;
        }
        this.api.getUsers().subscribe({
          next: (users) => {
            this.followerUsers = (users || []).filter((user) => followerIds.has(user.userId));
            this.followersLoading = false;
          },
          error: (err: any) => {
            this.followersError = err?.error?.message || err?.error || 'Failed to load followers';
            this.followersLoading = false;
          }
        });
      },
      error: (err: any) => {
        this.followersError = err?.error?.message || err?.error || 'Failed to load followers';
        this.followersLoading = false;
      }
    });
  }

  closeFollowersModal(): void {
    this.followersModalOpen = false;
    this.removeFollowerLoadingIds.clear();
  }

  unfollow(userId: number): void {
    if (this.unfollowLoadingIds.has(userId)) return;
    this.unfollowLoadingIds.add(userId);
    this.followingError = '';
    this.api.unfollowUser(userId).subscribe({
      next: () => {
        this.followedUsers = this.followedUsers.filter((user) => user.userId !== userId);
        this.followCounts = {
          ...this.followCounts,
          following: Math.max(0, this.followCounts.following - 1)
        };
        this.unfollowLoadingIds.delete(userId);
      },
      error: (err: any) => {
        this.followingError = err?.error?.message || err?.error || 'Failed to unfollow user';
        this.unfollowLoadingIds.delete(userId);
      }
    });
  }

  removeFollower(userId: number): void {
    if (this.removeFollowerLoadingIds.has(userId)) return;
    this.removeFollowerLoadingIds.add(userId);
    this.followersError = '';
    this.api.removeFollower(userId).subscribe({
      next: () => {
        this.followerUsers = this.followerUsers.filter((user) => user.userId !== userId);
        this.followCounts = {
          ...this.followCounts,
          followers: Math.max(0, this.followCounts.followers - 1)
        };
        this.removeFollowerLoadingIds.delete(userId);
      },
      error: (err: any) => {
        this.followersError = err?.error?.message || err?.error || 'Failed to remove follower';
        this.removeFollowerLoadingIds.delete(userId);
      }
    });
  }

  openUserProfile(userId: number): void {
    this.closeFollowingModal();
    this.closeFollowersModal();
    this.router.navigateByUrl(`/profile/${userId}`);
  }

  canReportUser(): boolean {
    return !!this.user && !this.isOwnProfile;
  }

  openUserReportModal(): void {
    this.reportModalOpen = true;
    this.selectedReportReason = '';
    this.reportDetails = '';
    this.reportUserError = '';
    this.reportUserSuccess = '';
    this.reportSubmitting = false;
  }

  closeUserReportModal(): void {
    this.reportModalOpen = false;
    this.reportUserError = '';
    this.reportSubmitting = false;
  }

  submitUserReport(): void {
    if (!this.user?.userId || !this.selectedReportReason || this.reportSubmitting) {
      if (!this.selectedReportReason) {
        this.reportUserError = 'Report reason is required';
      }
      return;
    }

    const details = this.reportDetails.trim();
    if (details.length > 500) {
      this.reportUserError = 'Additional details cannot exceed 500 characters';
      return;
    }

    this.reportSubmitting = true;
    this.reportUserError = '';
    this.api.reportUser({
      reportedUserId: this.user.userId,
      reason: this.selectedReportReason,
      details: details || null
    }).subscribe({
      next: (res) => {
        this.reportUserSuccess = res?.message || 'Report submitted. Thank you.';
        this.reportSubmitting = false;
        this.reportModalOpen = false;
      },
      error: (err: any) => {
        this.reportSubmitting = false;
        this.reportUserError = err?.error?.message || err?.error || 'Failed to submit report';
      }
    });
  }

  openDeleteConfirmation(blog: Blog): void {
    this.pendingDeleteBlog = blog;
  }

  closeDeleteConfirmation(): void {
    this.pendingDeleteBlog = null;
  }

  confirmDeleteBlog(): void {
    if (!this.pendingDeleteBlog?.idBlog || this.deleteLoading) return;
    this.deleteLoading = true;
    this.error = '';
    const blogId = this.pendingDeleteBlog.idBlog;
    this.api.deleteBlog(blogId).subscribe({
      next: () => {
        this.blogs = this.blogs.filter((item) => item.idBlog !== blogId);
        this.blogCount = Math.max(0, this.blogCount - 1);
        delete this.thumbnailByBlog[blogId];
        if (this.editingBlogId === blogId) {
          this.cancelEditBlog();
        }
        this.pendingDeleteBlog = null;
        this.deleteLoading = false;
      },
      error: (err: any) => {
        this.error = err?.error?.message || err?.error || 'Failed to delete blog';
        this.deleteLoading = false;
      }
    });
  }

  startEditBlog(blog: Blog): void {
    if (!blog.idBlog) return;
    this.error = '';
    this.editingBlogId = blog.idBlog;
    this.editBlog = {
      title: blog.title || '',
      content: blog.content || '',
      status: blog.status || 'ACTIVE',
      media: blog.media || ''
    };
    this.clearEditMediaSelection();
    this.api.getMediaByBlog(blog.idBlog).subscribe({
      next: (media) => (this.editExistingMedia = (media || []).map((item) => this.normalizeMedia(item))),
      error: () => (this.editExistingMedia = [])
    });
  }

  cancelEditBlog(): void {
    this.editingBlogId = null;
    this.editConfirmOpen = false;
    this.editBlog = { title: '', content: '', status: 'ACTIVE', media: '' };
    this.editExistingMedia = [];
    this.deletingExistingMediaId = null;
    this.clearEditMediaSelection();
    this.updateLoading = false;
  }

  removeExistingMedia(media: Media): void {
    if (!media.id || this.deletingExistingMediaId !== null) return;
    this.error = '';
    this.deletingExistingMediaId = media.id;
    this.api.deleteMedia(media.id).subscribe({
      next: () => {
        this.editExistingMedia = this.editExistingMedia.filter((item) => item.id !== media.id);
        const blogId = this.editingBlogId;
        if (blogId) {
          this.api.getFirstMediaByBlog(blogId).subscribe({
            next: (firstMedia) => (this.thumbnailByBlog[blogId] = firstMedia ? this.normalizeMedia(firstMedia) : null),
            error: () => (this.thumbnailByBlog[blogId] = null)
          });
        }
        this.deletingExistingMediaId = null;
      },
      error: (err: any) => {
        this.error = err?.error?.message || err?.error || 'Failed to delete media';
        this.deletingExistingMediaId = null;
      }
    });
  }

  hasRequiredEditText(): boolean {
    const title = this.editBlog.title?.trim() || '';
    const content = this.editBlog.content?.trim() || '';
    return title.length > 0 && content.length > 0;
  }

  onEditMediaChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    if (files.length > 5) {
      this.error = 'Maximum 5 files allowed';
      this.clearEditMediaSelection();
      input.value = '';
      return;
    }
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    if (totalSize > 10 * 1024 * 1024) {
      this.error = 'Total media size exceeds 10MB';
      this.clearEditMediaSelection();
      input.value = '';
      return;
    }
    this.error = '';
    this.clearEditMediaSelection();
    this.editMediaPreviews = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
      kind: file.type.startsWith('video') ? 'video' : 'image'
    }));
    this.editTotalMediaSize = totalSize;
  }

  removeEditMedia(index: number): void {
    const item = this.editMediaPreviews[index];
    if (item) {
      URL.revokeObjectURL(item.url);
    }
    this.editMediaPreviews.splice(index, 1);
    this.editTotalMediaSize = this.editMediaPreviews.reduce((sum, media) => sum + media.file.size, 0);
  }

  clearEditMediaSelection(): void {
    this.editMediaPreviews.forEach((item) => URL.revokeObjectURL(item.url));
    this.editMediaPreviews = [];
    this.editTotalMediaSize = 0;
  }

  saveEditedBlog(): void {
    if (!this.validateEditBlogBeforeSave()) return;
    this.editConfirmOpen = true;
  }

  closeEditConfirm(): void {
    if (this.updateLoading) return;
    this.editConfirmOpen = false;
  }

  confirmSaveEditedBlog(): void {
    if (!this.validateEditBlogBeforeSave()) return;
    const title = this.editBlog.title?.trim() || '';
    const content = this.editBlog.content?.trim() || '';
    const blogId = this.editingBlogId;
    if (!blogId) {
      this.updateLoading = false;
      return;
    }

    this.updateLoading = true;
    this.editConfirmOpen = false;
    this.error = '';

    this.api.updateBlog(blogId, { title, content, status: this.editBlog.status }).subscribe({
      next: (updated) => {
        const newFiles = this.editMediaPreviews.map((item) => item.file);
        const finishUpdate = () => {
          this.blogs = this.sortBlogsByIdDesc(
            this.blogs.map((item) => (item.idBlog === blogId ? { ...item, ...updated } : item))
          );
          this.api.getFirstMediaByBlog(blogId).subscribe({
            next: (media) => (this.thumbnailByBlog[blogId] = media ? this.normalizeMedia(media) : null),
            error: () => (this.thumbnailByBlog[blogId] = null)
          });
          this.cancelEditBlog();
        };

        if (!newFiles.length) {
          finishUpdate();
          return;
        }

        this.api.uploadMedia(blogId, newFiles).subscribe({
          next: () => finishUpdate(),
          error: (err: any) => {
            this.error = err?.error?.message || err?.error || 'Blog updated, but media upload failed';
            this.updateLoading = false;
          }
        });
      },
      error: (err: any) => {
        this.error = err?.error?.message || err?.error || 'Failed to update blog';
        this.updateLoading = false;
      }
    });
  }

  private validateEditBlogBeforeSave(): boolean {
    if (!this.editingBlogId || this.updateLoading) return false;
    const title = this.editBlog.title?.trim() || '';
    const content = this.editBlog.content?.trim() || '';
    if (!title || !content) {
      this.error = 'Title and content cannot be empty';
      return false;
    }
    if (content.length > this.maxBlogContentLength) {
      this.error = `Blog content cannot exceed ${this.maxBlogContentLength} characters`;
      return false;
    }
    return true;
  }

  private sortBlogsByIdDesc(blogs: Blog[]): Blog[] {
    return [...blogs].sort((a, b) => (b.idBlog || 0) - (a.idBlog || 0));
  }

  private normalizeMedia(media: Media): Media {
    const rawUrl = (media?.url || '').trim();
    if (!rawUrl) return media;
    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://') || rawUrl.startsWith('blob:')) {
      return media;
    }
    const normalizedPath = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
    return { ...media, url: `http://localhost:8080${normalizedPath}` };
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.clearEditMediaSelection();
  }

  formatRelative(dateValue?: string): string {
    if (!dateValue) return '';
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return '';
    const now = Date.now();
    const diffMs = Math.max(0, now - date.getTime());
    const minutes = Math.floor(diffMs / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes} min${minutes === 1 ? '' : 's'} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `${weeks} week${weeks === 1 ? '' : 's'} ago`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`;
    const years = Math.floor(days / 365);
    return `${years} year${years === 1 ? '' : 's'} ago`;
  }
}
