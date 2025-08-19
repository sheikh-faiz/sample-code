import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateExcelDataComponent } from './update-excel-data.component';

describe('UpdateExcelDataComponent', () => {
  let component: UpdateExcelDataComponent;
  let fixture: ComponentFixture<UpdateExcelDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UpdateExcelDataComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UpdateExcelDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
