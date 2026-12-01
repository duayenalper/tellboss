import type { Metadata } from 'next';
import OfferView from './view';
export const metadata:Metadata={title:'Tellboss · Teklif',referrer:'no-referrer',robots:{index:false,follow:false}};
export default function OfferPage(){return <OfferView/>;}
