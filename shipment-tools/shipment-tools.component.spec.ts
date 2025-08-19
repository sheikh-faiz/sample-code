import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShipmentToolsComponent } from './shipment-tools.component';

describe('ShipmentToolsComponent', () => {
  let component: ShipmentToolsComponent;
  let fixture: ComponentFixture<ShipmentToolsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShipmentToolsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShipmentToolsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
