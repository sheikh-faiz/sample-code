import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserFilesHistoryComponent } from './user-files-history.component';

describe('UserFilesHistoryComponent', () => {
  let component: UserFilesHistoryComponent;
  let fixture: ComponentFixture<UserFilesHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserFilesHistoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserFilesHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
