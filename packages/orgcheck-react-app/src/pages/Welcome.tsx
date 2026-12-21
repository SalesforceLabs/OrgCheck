import type { ReactNode } from 'react';

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="external noopener noreferrer">
      {children}
    </a>
  );
}

export default function Welcome() {
  return (
    <article className="slds-text-longform">
      <p>
        Introducing <b>Org Check</b>. An easy-to-install and easy-to-use Salesforce
        application in order to quickly analyze your org and its technical debt.
      </p>
      <h2 className="slds-text-heading_small">Support and feedback</h2>
      <ul className="slds-list_dotted">
        <li>
          <b>Issues or new ideas?</b> Track them at{' '}
          <ExternalLink href="https://sfdc.co/OrgCheck-Backlog">
            sfdc.co/OrgCheck-Backlog
          </ExternalLink>
        </li>
        <li>
          <b>Want to chat with other users?</b> Join us on the Trailblazer Community
          at{' '}
          <ExternalLink href="https://sfdc.co/OrgCheck-Community">
            sfdc.co/OrgCheck-Community
          </ExternalLink>
        </li>
        <li>
          <b>Social Media</b> Like and share posts on{' '}
          <ExternalLink href="https://www.linkedin.com/company/OrgChecksfdc">
            LinkedIn
          </ExternalLink>
          !
        </li>
      </ul>
      <p>
        <b>Org Check is free to use, but is not an official Salesforce product.</b>{' '}
        Org Check has not been officially tested or documented. Salesforce support
        is not available for Org Check. Support requests for Org Check should be
        directed to GitHub. Source code for Org Check can be found on GitHub under
        separate and different license terms.
      </p>
      <h2 className="slds-text-heading_small">Third party components</h2>
      <ul className="slds-list_dotted">
        <li>
          <b>D3js</b>: distributed under the ISC license, more info at{' '}
          <ExternalLink href="https://d3js.org">d3js.org</ExternalLink>
        </li>
        <li>
          <b>fflate</b>: distributed under the MIT license, more info at{' '}
          <ExternalLink href="https://101arrowz.github.io/fflate">
            101arrowz.github.io/fflate
          </ExternalLink>
        </li>
        <li>
          <b>JsForce</b>: distributed under the MIT license, more info at{' '}
          <ExternalLink href="https://jsforce.github.io">jsforce.github.io</ExternalLink>
        </li>
        <li>
          <b>SheetJS</b>: distributed under the Apache license v2.0, more info at{' '}
          <ExternalLink href="https://sheetjs.com/">sheetjs.com</ExternalLink>
        </li>
        <li>
          <b>Lightning Flow Scanner</b>: distributed under the MIT License, more info
          at{' '}
          <ExternalLink href="https://flow-scanner.github.io/lightning-flow-scanner">
            flow-scanner.github.io/lightning-flow-scanner
          </ExternalLink>
        </li>
        <li>
          <b>Xyris</b>: online website used to animate Org Checky (our mascot), more
          info at <ExternalLink href="https://xyris.app/">xyris.app</ExternalLink>
        </li>
      </ul>
    </article>
  );
}
