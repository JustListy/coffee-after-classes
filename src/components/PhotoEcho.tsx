import type { ImgHTMLAttributes } from 'react';

export function PhotoEcho({ src, ...props }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  return <>
    <img src={src} decoding="async" {...props} />
    <img className="photo-echo echo-luma" src={src} srcSet={props.srcSet} sizes={props.sizes} loading={props.loading} decoding="async" alt="" aria-hidden="true" />
    <span className="photo-echo echo-red" aria-hidden="true" />
  </>;
}
