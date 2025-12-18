import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Header } from './components/header/header';
import { Footer } from './components/footer/footer';
import { Landing } from './components/landing/landing';
import { Wizard } from './components/wizard/wizard';
import { QueueContainer } from './components/queue-container/queue-container';
import { GameCard } from './components/game-card/game-card';
import { LibraryList } from './components/library-list/library-list';
import { WizardSummary } from './components/wizard-summary/wizard-summary';
import { TimeAgoPipe } from './pipes/time-ago-pipe';

@NgModule({
  declarations: [
    App,
    Header,
    Footer,
    Landing,
    Wizard,
    QueueContainer,
    GameCard,
    LibraryList,
    WizardSummary,
    TimeAgoPipe
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptorsFromDi())
  ],
  bootstrap: [App]
})
export class AppModule { }
