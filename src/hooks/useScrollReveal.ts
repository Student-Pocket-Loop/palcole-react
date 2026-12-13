import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Registra el plugin encargado de las animaciones de scroll. */
gsap.registerPlugin(ScrollTrigger);

/**
 * Anima la aparición de un elemento cuando entra
 * en la zona visible de la pantalla.
 *
 * Respeta las preferencias de movimiento del usuario
 * y libera los recursos al desmontar el componente.
 *
 * @returns Referencia al elemento que se desea animar.
 */
export default function useScrollReveal() {

    /** Referencia al elemento HTML que será animado. */
    const elementRef = useRef<HTMLElement>(null);

    useEffect(() => {

        /** Elemento HTML al que se aplica la animación. */
        const element = elementRef.current;

        if (!element) {
            return;
        }

        /** Gestiona las preferencias de movimiento. */
        const media = gsap.matchMedia();

        media.add(
            '(prefers-reduced-motion: no-preference)',
            () => {

                gsap.fromTo(
                    element,
                    {
                        opacity: 0.4
                    },
                    {
                        opacity: 1,

                        duration: 0.45,

                        ease: 'power2.out',

                        immediateRender: false,

                        clearProps: 'opacity',

                        scrollTrigger: {

                            trigger: element,

                            start: 'top bottom',

                            once: true
                        }
                    }
                );
            }
        );

        // Libera las animaciones y restaura los estilos.
        return () => {
            media.revert();
        };

    }, []);

    return elementRef;
}
