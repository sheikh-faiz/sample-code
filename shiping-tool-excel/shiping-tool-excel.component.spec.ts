import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShipingToolExcelComponent } from './shiping-tool-excel.component';

describe('ShipingToolExcelComponent', () => {
  let component: ShipingToolExcelComponent;
  let fixture: ComponentFixture<ShipingToolExcelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShipingToolExcelComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShipingToolExcelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
