import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExcelRowComponent } from './excel-row.component';

describe('ExcelRowComponent', () => {
  let component: ExcelRowComponent;
  let fixture: ComponentFixture<ExcelRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExcelRowComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExcelRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
