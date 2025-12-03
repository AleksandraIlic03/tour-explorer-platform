import { Component, EventEmitter, Input, Output, OnChanges, OnInit} from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { BlogPost } from '../../models/blog.model';
import { BlogService } from '../../services/blog.service';
import { Observable, forkJoin } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';


@Component({
  selector: 'xp-blog-form',
  templateUrl: './blog-form.component.html',
  styleUrls: ['./blog-form.component.css']
})
export class BlogFormComponent implements OnChanges, OnInit {

  @Input() blog?: BlogPost;
  @Output() formSubmitted = new EventEmitter<void>();
  existingImages: any[] = [];

  blogForm = new FormGroup({
    title: new FormControl('', Validators.required),
    description: new FormControl('', Validators.required)
  });

  selectedFiles: File[] = [];
  isSubmitting: boolean = false; // Zaštita od dvostrukog klika

  constructor(private blogService: BlogService, private router: Router, private route: ActivatedRoute,  private snackBar: MatSnackBar) { }

  ngOnInit(): void {
  const id = this.route.snapshot.paramMap.get('id');
  if (id) {
    const blogId = Number(id);

    this.blogService.getBlogById(blogId).subscribe({
      next: blog => {
        this.blog = blog;
        this.blogForm.patchValue({
          title: blog.title,
          description: blog.description
        });

        this.blogService.getImagesByBlogId(blog.id!).subscribe((images: any[]) => {
           this.existingImages = images.filter(img => img.base64 && img.id != null).map(img => ({
               id: img.id,
               Base64: img.base64,
               ContentType: img.contentType,
               url: `data:${img.contentType};base64,${img.base64}`
           }));
        });


      },
      error: () => this.router.navigate(['/blog'])
    });
  }
}


  ngOnChanges(): void {
    if (this.blog) {
      this.blogForm.patchValue({
        title: this.blog.title,
        description: this.blog.description
      });
    }
  }

  onFileSelected(event: any) {
    this.selectedFiles = Array.from(event.target.files);
  }

  submitForm(): void {
    if (this.isSubmitting) {
      console.log('Form already submitting, ignoring duplicate click');
      return;
    }

    if (this.blogForm.invalid) {
      console.log('Form is invalid');
      return;
    }

    this.isSubmitting = true;
    console.log('Submitting form...', {
      blog: this.blog,
      selectedFiles: this.selectedFiles.length
    });

    const blogData: BlogPost = {
      id: this.blog?.id,
      title: this.blogForm.value.title || '',
      description: this.blogForm.value.description || ''
    };

    const save$ = this.blog ? 
      this.blogService.updateBlog(blogData) : 
      this.blogService.createBlog(blogData);

    save$.subscribe({
      next: (savedBlog) => {
        console.log('Blog saved:', savedBlog);
        const message = this.blog ? 'Blog updated successfully!' : 'Blog created successfully!';
    
       this.snackBar.open(message, 'Close', {
         duration: 3000, 
         horizontalPosition: 'right',
         verticalPosition: 'top',
       });
        if (this.selectedFiles.length > 0) {
          console.log('Uploading images for blog:', savedBlog.id);
          this.uploadImages(savedBlog.id!);
        } else {
          this.isSubmitting = false;
          this.router.navigate(['']);
        }
      },
      error: (err) => {
        console.error('Error saving blog:', err);
        this.isSubmitting = false;
        this.snackBar.open('Failed to save blog', 'Close', { duration: 3000 });
      }
    });
  }

  private uploadImages(blogId: number) {
    console.log('Starting image upload for blog:', blogId, 'Files:', this.selectedFiles.length);
    const uploads = this.selectedFiles.map((file, index) => {
      console.log(`Uploading image ${index + 1}/${this.selectedFiles.length}:`, file.name);
      return this.uploadImage(blogId, file, index);
    });

    forkJoin(uploads).subscribe({
      next: () => {
       console.log('All images uploaded successfully');
       this.snackBar.open('Images uploaded successfully!', 'Close', { duration: 3000 });
       this.isSubmitting = false;
       this.router.navigate(['']);
      },
      error: err => {
        console.error('Upload failed:', err);
        this.snackBar.open('Failed to upload images', 'Close', { duration: 3000 });
        this.isSubmitting = false;
      }
    });
  }

  private uploadImage(blogId: number, file: File, order: number) {
    const reader = new FileReader();

    return new Observable<void>(observer => {
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];

        console.log(`Sending image to backend:`, { blogId, fileName: file.name, order });

        this.blogService.addBlogImage(blogId, {
          Base64: base64,
          ContentType: file.type,
          Order: order
        }).subscribe({
          next: () => {
            console.log(`Image ${file.name} uploaded successfully`);
            observer.complete();
          },
          error: err => {
            console.error(`Image ${file.name} upload failed:`, err);
            observer.error(err);
          }
        });
      };

      reader.readAsDataURL(file);
    });
  }

  removeExistingImage(img: any) {
    if (!img.id) return;

    this.blogService.deleteBlogImage(img.id).subscribe({
      next: () => {
        this.existingImages = this.existingImages.filter(i => i.id !== img.id);
      },
      error: err => console.error('Failed to delete image', err)
    });
  }


}
