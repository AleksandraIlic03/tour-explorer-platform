import { Component, Input, OnInit } from '@angular/core';
import { BlogImage } from '../../models/blog.model';

@Component({
  selector: 'xp-blog-images',
  templateUrl: './blog-images.component.html',
  styleUrls: ['./blog-images.component.css']
})
export class BlogImagesComponent implements OnInit {

  @Input() images: BlogImage[] = [];

  ngOnInit(): void { }

}
