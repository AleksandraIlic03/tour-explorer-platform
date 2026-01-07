import { Component } from '@angular/core';
import { OnInit } from '@angular/core';
import { ProfileService } from '../profile.service';
import { ProfileDto } from '../profile.dto';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'xp-all-profiles',
  templateUrl: './all-profiles.component.html',
  styleUrls: ['./all-profiles.component.css']
})
export class AllProfilesComponent implements OnInit {
  profiles: ProfileDto[] = [];
  displayedColumns: string[] = ['profileImage', 'name', 'surname', 'email', 'role'];
  totalCount = 0;
  pageSize = 10;
  pageIndex = 0;
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(private profileService: ProfileService) { }

  ngOnInit(): void {
    this.loadProfiles();
  }

  loadProfiles(page: number = 1, pageSize: number = 10): void {
    this.profileService.getAllProfiles(page, pageSize).subscribe(paged => {
      this.profiles = paged.results;
      this.totalCount = paged.totalCount;
      this.pageSize = pageSize;
      this.pageIndex = page - 1;
    });
  }


  onPageChange(event: PageEvent): void {
    this.loadProfiles(event.pageIndex + 1, event.pageSize);
  }

  getProfileImage(profile: ProfileDto): string {
    return this.profileService.getFullImageUrl(profile.profileImagePath || profile.profileImageBase64 || '');
  }
}
