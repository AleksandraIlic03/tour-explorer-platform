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
           console.log('images from backend:', images);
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
        const message = this.blog ? 'Blog updated successfully!' : 'Blog created successfully!';
    
       this.snackBar.open(message, 'Close', {
         duration: 3000, 
         horizontalPosition: 'right',
         verticalPosition: 'top',
       });
        if (this.selectedFiles.length > 0) {
          this.uploadImages(savedBlog.id!);
        } else {
          this.router.navigate(['']);
        }
      }
    });
  }

  private uploadImages(blogId: number) {
  
    const uploads = this.selectedFiles.map(file => this.uploadImage(blogId, file));

    forkJoin(uploads).subscribe({
      next: () => {
       this.snackBar.open('Images uploaded successfully!', 'Close', { duration: 3000 });
       this.router.navigate(['']);
      },
      error: err => {
        this.snackBar.open('Failed to upload images', 'Close', { duration: 3000 });
        console.error('Upload failed', err);
      }
    });
  }

  private uploadImage(blogId: number, file: File) {
    const reader = new FileReader();

    return new Observable<void>(observer => {
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];

        this.blogService.addBlogImage(blogId, {
          Base64: base64,
          ContentType: file.type,
          Order: 0
        }).subscribe({
          next: () => observer.complete(),
          error: err => observer.error(err)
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
