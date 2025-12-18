import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Landing } from './components/landing/landing';
import { Wizard } from './components/wizard/wizard';
import { QueueContainer } from './components/queue-container/queue-container';

const routes: Routes = [
  { path: '', component: Landing }, // Homepage
  { path: 'wizard', component: Wizard },
  { path: 'queue', component: QueueContainer }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
