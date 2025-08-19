import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditExceldataRowComponent } from './edit-exceldata-row.component';

describe('EditExceldataRowComponent', () => {
  let component: EditExceldataRowComponent;
  let fixture: ComponentFixture<EditExceldataRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EditExceldataRowComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditExceldataRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
