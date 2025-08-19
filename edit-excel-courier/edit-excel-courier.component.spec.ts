import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditExcelCourierComponent } from './edit-excel-courier.component';

describe('EditExcelCourierComponent', () => {
  let component: EditExcelCourierComponent;
  let fixture: ComponentFixture<EditExcelCourierComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EditExcelCourierComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditExcelCourierComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
