import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditExcelCourierActionComponent } from './edit-excel-courier-action.component';

describe('EditExcelCourierActionComponent', () => {
  let component: EditExcelCourierActionComponent;
  let fixture: ComponentFixture<EditExcelCourierActionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EditExcelCourierActionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditExcelCourierActionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
