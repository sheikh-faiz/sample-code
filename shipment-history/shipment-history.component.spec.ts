import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ShipmentHistoryComponent } from './shipment-history.component';

describe('ShipmentHistoryComponent', () => {
  let component: ShipmentHistoryComponent;
  let fixture: ComponentFixture<ShipmentHistoryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ShipmentHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ShipmentHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
