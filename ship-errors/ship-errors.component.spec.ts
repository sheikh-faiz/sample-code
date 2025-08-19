import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShipErrorsComponent } from './ship-errors.component';

describe('ShipErrorsComponent', () => {
  let component: ShipErrorsComponent;
  let fixture: ComponentFixture<ShipErrorsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShipErrorsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShipErrorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
