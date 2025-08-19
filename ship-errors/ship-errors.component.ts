import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-ship-errors',
  templateUrl: './ship-errors.component.html',
  styleUrls: ['./ship-errors.component.scss']
})
export class ShipErrorsComponent implements OnInit {
  @Input() message:string ='';
  @Input() showlessmore:boolean=false;
  
  less = true;
  constructor() { }

  ngOnInit(): void {
  }

}
