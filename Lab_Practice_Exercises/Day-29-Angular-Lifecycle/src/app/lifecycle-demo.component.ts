import {
  AfterContentChecked, AfterContentInit, AfterViewChecked, AfterViewInit,
  Component, DoCheck, Input, OnChanges, OnDestroy, OnInit, SimpleChanges
} from '@angular/core';

@Component({
  selector: 'app-lifecycle-demo',
  standalone: true,
  template: `<p>Lifecycle active for: <strong>{{ studentName }}</strong> (loaded {{ records.length }} records)</p>`
})
export class LifecycleDemoComponent implements
  OnChanges, OnInit, DoCheck, AfterContentInit, AfterContentChecked,
  AfterViewInit, AfterViewChecked, OnDestroy {

  @Input() studentName = 'Ananya Reddy';
  records: string[] = [];
  private timerId?: ReturnType<typeof setInterval>;

  ngOnChanges(changes: SimpleChanges): void { console.log('1. ngOnChanges', changes); }
  ngOnInit(): void {
    console.log('2. ngOnInit — loading student records');
    this.records = ['Ananya Reddy', 'Rohan Sharma', 'Meera Iyer'];
    this.timerId = setInterval(() => console.log('heartbeat'), 30000);
  }
  ngDoCheck(): void { console.log('3. ngDoCheck'); }
  ngAfterContentInit(): void { console.log('4. ngAfterContentInit'); }
  ngAfterContentChecked(): void { console.log('5. ngAfterContentChecked'); }
  ngAfterViewInit(): void { console.log('6. ngAfterViewInit'); }
  ngAfterViewChecked(): void { console.log('7. ngAfterViewChecked'); }
  ngOnDestroy(): void {
    console.log('8. ngOnDestroy — cleaning up timer');
    if (this.timerId) clearInterval(this.timerId);
  }
}
